/** The sums of the Speedboat's stage, pure and unit-tested: her outline, the waves that come at her, the foam and the spray she throws. */

import { BOAT, FOAM, POSTS, WAVES } from './speedboat.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const wrap = (v: number, from: number, to: number): number => from + ((((v - from) % (to - from)) + (to - from)) % (to - from));

/** Her half width at depth `z`, as a share of her full half width: straight sides, then a round bow. */
export function hullShare(z: number): number {
  if (z >= BOAT.straight) return 1;
  if (z <= BOAT.bow) return 0;
  const k = (z - BOAT.bow) / (BOAT.straight - BOAT.bow);
  return Math.sqrt(1 - (1 - k) ** 2.2);
}

/** Where wave row `i` of `n` is at time `t`: they come from the horizon to the stern, evenly spaced, for ever. */
export const waveRow = (t: number, i: number, n: number): number =>
  wrap(WAVES.start + (i / n) * (WAVES.end - WAVES.start) + t * WAVES.speed, WAVES.start, WAVES.end);

/** How much of a row shows: it fades in at the horizon and out as it passes under the eye. */
export const waveShow = (z: number): number => clamp01((z - WAVES.start) / 0.5) * clamp01((WAVES.end - z) / 0.25);

/** How far a line of foam has come: `at` its own start, 0 to 1. */
export const streakZ = (t: number, at: number): number =>
  wrap(WAVES.start + 0.6 + at * (WAVES.end - WAVES.start - 0.6) + t * FOAM.streaks.speed, WAVES.start + 0.6, WAVES.end);

/** The white water along her side comes aft in lengths that meet end to end; the far end of length `i`. */
export function washZ(t: number, i: number): { readonly far: number; readonly near: number } {
  const from = BOAT.bow + 0.25;
  const long = (BOAT.near - from) / FOAM.wash.parts;
  const far = from - long + ((t * FOAM.wash.speed) % long) + i * long;
  return { far, near: far + long };
}

/** One ball of spray off the bow, `k` 0 to 1 through its life: out, up and over, thinning. */
export const bowPuff = (k: number): { readonly out: number; readonly up: number; readonly size: number; readonly a: number } => ({
  out: 0.9 * k,
  up: 4 * k * (1 - k) * 0.9,
  size: 0.45 + 0.75 * k,
  a: clamp01(k * 8) * (1 - k) ** 0.7,
});

/** The sheet of spray over her side: which side, how high it stands (0 to 1) and how much of it shows; null between two. */
export function plumeAt(t: number): { readonly side: -1 | 1; readonly up: number; readonly a: number } | null {
  const n = Math.floor(t / FOAM.plume.everyS);
  const k = (t - n * FOAM.plume.everyS) / FOAM.plume.forS;
  if (k < 0 || k >= 1) return null;
  return { side: n % 2 === 0 ? -1 : 1, up: Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) ** 0.8, a: clamp01(k * 6) * clamp01((1 - k) * 2.4) };
}

/** Harbour post `i` going by. */
export const postZ = (t: number, i: number): number => wrap(-4 + (i / POSTS.n) * 4.6 + t * POSTS.speed, -4, 0.6);
