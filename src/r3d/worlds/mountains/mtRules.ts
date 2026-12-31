/** Pure sums of the Mountains' stage (unit-tested): the bends of the stream, how a peak's rock folds and where its snow lies, the hang of a rope, a cabin's place on it, a puff of smoke. */

import { CABLE, LIFE, ROCK, type Peak } from './mountains.data';

type Row = readonly [number, number, number];
export interface Bend {
  readonly x: number;
  readonly z: number;
  readonly w: number;
}

/** A smooth curve through a ribbon's points: `t` 0 at its first, 1 at its last. */
export function bendAt(path: readonly Row[], t: number): Bend {
  const n = path.length - 1;
  const k = Math.max(0, Math.min(0.99999, t)) * n;
  const i = Math.floor(k);
  const u = k - i;
  const p = (j: number): Row => path[Math.max(0, Math.min(n, j))] ?? [0, 0, 0];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const mix = (m: 0 | 1 | 2): number =>
    0.5 *
    (2 * b[m] +
      (c[m] - a[m]) * u +
      (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u +
      (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3);
  return { x: mix(0), z: mix(1), w: mix(2) };
}

/** A steady number from 0 to 1 for a place on a peak. */
export const grain = (a: number, b: number): number => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** How far the rock stands out at angle `a` (0 faces the eye), 1 on a ridge and less in the bowl between two. */
export function foldAt(aretes: readonly number[], a: number): number {
  let near = Infinity;
  for (const r of aretes) near = Math.min(near, Math.abs(a - r));
  return 1 - 0.3 * Math.min(1, near / 0.5);
}

/** A point of a peak's face in shares of its height, from its summit (`k` 0) to its foot (1): out to the side, up, and toward the eye. */
export function peakPoint(p: Peak, a: number, k: number): readonly [number, number, number] {
  const fold =
    k === 0
      ? 1
      : foldAt(p.aretes, a) *
        (1 + 0.16 * (grain(p.seed + Math.round(a * 9), Math.round(k * 8)) - 0.5));
  // Steep at the top, sweeping out at the foot.
  const r = p.foot * (0.42 * k + 0.58 * k ** 1.9) * fold;
  const up =
    1 - k + (k > 0 && k < 1 ? 0.05 * (grain(p.seed * 3 + Math.round(a * 7), k * 11) - 0.5) : 0);
  return [Math.sin(a) * r + p.lean * (1 - k) ** 1.6 * p.foot, up, Math.cos(a) * r * 0.8];
}

/** Whether snow lies on a face `down` the peak (0 the summit), `turn` round it: it reaches lower in the bowls and on the shaded side. */
export const snowOn = (p: Peak, down: number, turn: number): boolean =>
  down <
  p.snow +
    0.2 * (1 - foldAt(p.aretes, turn)) +
    0.12 * (grain(p.seed + turn * 5, 1) - 0.5) +
    0.05 * Math.sin(turn);

/** How much a rope hangs under the straight line between its ends at `t` (0 to 1): 0 at both, 1 in the middle. */
export const hang = (t: number): number => 4 * t * (1 - t);

/** Where cabin `i` of `n` is on the wire at `at` seconds, 0 to 1 and which way it goes: there and back again, slowing at each end. */
export function cabinAt(
  at: number,
  i: number,
  n: number,
): { readonly t: number; readonly back: boolean } {
  const q = (((at / CABLE.cabins.forS + i / n) % 1) + 1) % 1;
  const back = q > 0.5;
  const u = back ? 2 - q * 2 : q * 2;
  return { t: u, back };
}

export interface Puff {
  /** Over the chimney and to the side of it, in shares of the house's height. */
  readonly up: number;
  readonly side: number;
  readonly size: number;
  readonly alpha: number;
}

/** One puff of smoke, `t` from 0 (at the chimney) to 1 (gone). */
export function smokeAt(t: number, seed: number): Puff {
  const S = LIFE.smoke;
  const q = Math.max(0, Math.min(1, t));
  const [a, b] = S.grow;
  return {
    up: S.rise * (1 - (1 - q) ** 1.5),
    side: S.drift * q ** 1.4 + 0.05 * Math.sin(seed * 4 + q * 6) * q,
    size: a + (b - a) * q,
    alpha: S.a * Math.min(1, q * 8) * (1 - q),
  };
}

/** The light on a facet from its normal (the sun is up on the left and a little toward the eye), 0 to 1. */
export function litBy(n: readonly [number, number, number]): number {
  const l = Math.hypot(n[0], n[1], n[2]) || 1;
  return Math.max(
    0,
    Math.min(1, 0.34 + 0.86 * ((-0.72 * n[0] + 0.42 * n[1] + 0.4 * n[2]) / l) - 0.1),
  );
}

export const PEAK_FACES = ROCK.segs * ROCK.rows * 2;
