/** What a wave may throw (pure, unit-tested): the plain pool of a lap, a switched family, and the weighted draw. */

import type { Rng } from '../behaviours';
import { EARLY_IDS, TARGET_DEFS, type TargetDef } from '../targets.data';
import { GANG_TARGETS } from '../gang/gangDefs';
import { PLACE_CAST_TARGETS } from './placeCastTargets';

/** What the pools ask of the wall: whether a blocker has an instrument to sit on and a thief gold to take. */
export interface PoolView {
  readonly instrumentsFree: number;
  readonly gold: number;
}

/** Defs that may be drawn at `inRound` given what is on the wall. */
export function eligible(inRound: number, view: PoolView, early = false): TargetDef[] {
  return TARGET_DEFS.filter(
    (d) =>
      d.weight > 0 &&
      (early ? EARLY_IDS.includes(d.id) : d.minWave <= inRound) &&
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
}

/** The defs of a jumped-to family that may be thrown now (a blocker needs a free instrument, a thief gold). */
export function familyPool(ids: readonly string[], view: PoolView): TargetDef[] {
  const defs = [...TARGET_DEFS, ...PLACE_CAST_TARGETS, ...GANG_TARGETS].filter(
    (d) => ids.includes(d.id) && !d.boss,
  );
  const ok = defs.filter(
    (d) =>
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
  return (ok.length > 0 ? ok : defs).map((d) => ({ ...d, weight: Math.max(1, d.weight) }));
}

/** A weighted draw from `defs`. */
export function drawDef(defs: readonly TargetDef[], rng: Rng): TargetDef | null {
  const total = defs.reduce((s, d) => s + d.weight, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (const d of defs) {
    r -= d.weight;
    if (r <= 0) return d;
  }
  return defs[defs.length - 1] ?? null;
}
