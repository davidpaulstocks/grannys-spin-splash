/** Where the sea meets the sand and how a wave comes in: pure sums, unit-tested (`worldBeach.test.ts`). `u` runs across the view, -1 its left end and 1 its right. */

import { SHORE, WAVES } from './beach.data';

const smooth = (a: number, b: number, v: number): number => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** The shore's depth at `u`: a bay, farther back on the huts' side. */
export const shoreZ = (u: number): number =>
  SHORE.mid + SHORE.right * smooth(-0.15, 0.62, u) + SHORE.left * smooth(-0.05, -0.75, u) + 0.018 * Math.sin(u * 9);

export interface Wave {
  /** How far it has come: 0 out at sea, 1 at the shore's line (it stays 1 as the foam runs up the sand). */
  readonly come: number;
  /** The crest's height, 0 to 1. */
  readonly up: number;
  /** How far up the sand the foam lies, 0 to 1. */
  readonly run: number;
  /** How strong the foam on the sand is, 0 to 1. */
  readonly foam: number;
}

/** Wave `i` of `n` at time `t`: it rolls in, breaks, and its foam runs up the sand and drains away. */
export function waveAt(t: number, i: number, n: number): Wave {
  const p = (((t / WAVES.periodS + i / n) % 1) + 1) % 1;
  if (p < WAVES.roll) {
    const q = p / WAVES.roll;
    // The sea shoals: far off it seems to stand, near the shore it hurries.
    const come = q ** 0.8;
    return { come, up: smooth(0, 0.55, q) * (1 - smooth(0.9, 1, q) * 0.75), run: 0, foam: 0 };
  }
  const r = (p - WAVES.roll) / (1 - WAVES.roll);
  return { come: 1, up: 0.25 * (1 - smooth(0, 0.25, r)), run: Math.sin(Math.PI * Math.min(1, r * 1.04)) ** 0.8, foam: 1 - r ** 3 };
}

/** How far up the sand the foam reaches now, of all the waves. */
export const foamEdge = (t: number, n: number): number =>
  Math.max(0, ...[...Array(n).keys()].map((i) => waveAt(t, i, n).run));

/** The depth of a rolling wave at `u`: straight out at sea, bent to the shore as it nears. */
export const waveZ = (come: number, u: number): number => WAVES.start + (shoreZ(u) - WAVES.start) * come;
