/** The scripted run as loops: built from the carnival's own tables (waves, padlocks, boss, singers) and the fuse rows, for a middling simulated player. */

import { ARC, LOCK_ROUND_SCALE, LOCK_THRESHOLDS, MERCY_FROM_MS, MERCY_PER_S } from '../arc.data';
import { RESULTS_HOLD_MS, ROUND_MS, SINGER_FROM_MS } from '../carnival.data';
import { promptCrackTimes } from '../fuse/fuseRules';
import { FUSES } from '../fuse/fuses.data';
import { SHEET } from '../fuse/sheet.data';
import { LEDGER, SIM_PLAYER } from './ledger.data';
import type { Loop } from './loopLedger';

const MS = 1000;
const NEVER_S = 1e6;

/** Seconds into a round at which the padlock with `threshold` progress units breaks for the sim player. */
export function lockBreakS(threshold: number, round: number): number {
  const need = threshold * (1 + LOCK_ROUND_SCALE * round);
  const mercyFrom = MERCY_FROM_MS / MS;
  const plain = need / SIM_PLAYER.progressPerS;
  if (plain <= mercyFrom) return plain;
  return (need + MERCY_PER_S * mercyFrom) / (SIM_PLAYER.progressPerS + MERCY_PER_S);
}

/** One round's loops, from `startS`. */
export function roundLoops(startS: number, round: number): { loops: Loop[]; endS: number } {
  const loops: Loop[] = [];
  const bossEnd = startS + ROUND_MS / MS + SIM_PLAYER.bossFightS;
  const cageS = (ARC.dropAtMs + ARC.dropMs) / MS;
  loops.push({
    id: `boss-${round}`,
    kind: 'boss',
    openS: startS + ARC.swoopAtMs / MS,
    closeS: bossEnd,
  });
  LOCK_THRESHOLDS.forEach((th, i) =>
    loops.push({
      id: `lock-${round}-${i + 1}`,
      kind: 'prize',
      openS: startS + cageS,
      closeS: Math.min(bossEnd, startS + lockBreakS(th, round)),
    }),
  );
  loops.push({
    id: `singers-${round}`,
    kind: 'singer',
    openS: startS + SINGER_FROM_MS / MS,
    closeS: startS + SINGER_FROM_MS / MS + SIM_PLAYER.singerOpenS,
  });
  return { loops, endS: bossEnd + RESULTS_HOLD_MS / MS };
}

/** The fuses' loops for one seed: each stands from its `standsFromMs` (both from the first frame) and each ready window is a short loop. */
export function fuseLoops(seed: number): Loop[] {
  const loops: Loop[] = [
    { id: 'sheet', kind: 'hidden', openS: 0, closeS: SHEET.unveilAtMs / MS },
    // The egg never hatches in a session: a question that stays open.
    { id: 'egg', kind: 'hidden', openS: 0, closeS: NEVER_S },
  ];
  FUSES.forEach((row, n) => {
    const cracks = promptCrackTimes(row, seed + n).map((ms) => ms / MS);
    const lastCrack = cracks[cracks.length - 1] ?? 0;
    const burst = lastCrack + row.pressDelayMs / MS;
    loops.push({ id: `fuse-${row.id}`, kind: 'fuse', openS: row.standsFromMs / MS, closeS: burst });
    cracks.forEach((s, i) =>
      loops.push({
        id: `ready-${row.id}-${i + 1}`,
        kind: 'fuse',
        openS: s,
        closeS: s + SIM_PLAYER.reactS,
      }),
    );
    if (row.payoff === 'flood')
      loops.push({
        id: `flood-${row.id}`,
        kind: 'drop',
        openS: burst,
        closeS: burst + SIM_PLAYER.floodS,
      });
  });
  return loops;
}

/** The whole script: rounds back to back, and (with `fuses`) the fuses. */
export function buildScript(fuses: boolean, seed = 1): Loop[] {
  const loops: Loop[] = [];
  let t = 0;
  for (let round = 0; t < LEDGER.toS + 60; round++) {
    const r = roundLoops(t, round);
    loops.push(...r.loops);
    t = r.endS;
  }
  if (fuses) loops.push(...fuseLoops(seed));
  return loops;
}
