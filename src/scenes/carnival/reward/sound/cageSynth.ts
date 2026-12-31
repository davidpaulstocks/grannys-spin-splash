/**
 * The cage's explosion, built from oscillators and noise (no download) on any audio context: the bars
 * rattling as they glow, then the crash (a deep boom, a clang of iron, pieces ringing on the ground), the
 * crowd's cheer and the "ta-da" as the friend lands. Levels are read offline (`tools/reward-check/levels.mjs`);
 * nobody has heard them.
 */

import { bell, drop, hiss } from '../../unlock/unlockSynth';
import { buildCheer } from './rewardSynth';

const GAIN = {
  rattle: 0.09,
  boom: 0.42,
  blast: 0.24,
  clang: 0.075,
  piece: 0.035,
  tada: 0.12,
} as const;
/** A struck iron bar: its partials are in no key. */
const IRON_HZ = [311, 497, 823, 1187, 1741, 2630] as const;
const RATTLE_GAP_S = 0.032;
/** The pieces landing, seconds after the crash. */
const PIECES_S = [0.24, 0.33, 0.39, 0.5, 0.56, 0.69] as const;

/** The bars rattle for `s` seconds, harder and higher as they go. */
export function buildRattle(ctx: BaseAudioContext, dest: AudioNode, t0: number, s: number): void {
  const n = Math.floor(s / RATTLE_GAP_S);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) / n;
    const at = t0 + i * RATTLE_GAP_S;
    drop(ctx, dest, at, 900 + 900 * k, 700 + 700 * k, 0.014, GAIN.rattle * k);
    hiss(ctx, dest, at, 'highpass', 3500, GAIN.rattle * 0.6 * k, 0.001, 0.016);
  }
}

/** The explosion; the friend lands `landS` later, on `chord` (its notes, lowest first). */
export function buildCrash(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  landS: number,
  chord: readonly number[],
): void {
  drop(ctx, dest, t0, 150, 36, 0.34, GAIN.boom);
  hiss(ctx, dest, t0, 'lowpass', 2600, GAIN.blast, 0.002, 0.3);
  hiss(ctx, dest, t0, 'highpass', 4200, GAIN.blast * 0.35, 0.001, 0.12);
  for (const hz of IRON_HZ) bell(ctx, dest, t0, hz, GAIN.clang, 0.5);
  PIECES_S.forEach((s, i) => {
    const hz = (IRON_HZ[(i * 2 + 1) % IRON_HZ.length] ?? 823) * 1.5;
    bell(ctx, dest, t0 + s, hz, GAIN.piece, 0.14);
  });
  buildCheer(ctx, dest, t0 + 0.12);
  const [first = 392, ...rest] = chord;
  const at = t0 + Math.max(0.05, landS);
  bell(ctx, dest, at - 0.09, first, GAIN.tada, 0.12);
  for (const hz of [first, ...rest]) bell(ctx, dest, at, hz, GAIN.tada, 0.8);
}
