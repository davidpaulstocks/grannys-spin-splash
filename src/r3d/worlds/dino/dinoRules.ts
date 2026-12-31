/** Pure sums of Dinosaur Valley's stage (unit-tested): the lava river's bends, a puff of the mountain's breath, the egg that is nearly ready. */

import { LIFE, RIVER } from './dino.data';

export interface Bend {
  readonly x: number;
  readonly z: number;
  readonly w: number;
}

/** A smooth curve through the river's points: `t` 0 at the mountain, 1 at the side of the valley. */
export function riverAt(path: readonly (readonly [number, number, number])[], t: number): Bend {
  const n = path.length - 1;
  const k = Math.max(0, Math.min(0.99999, t)) * n;
  const i = Math.floor(k);
  const u = k - i;
  const p = (j: number): readonly [number, number, number] =>
    path[Math.max(0, Math.min(n, j))] ?? [0, 0, 0];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const mix = (m: 0 | 1 | 2): number =>
    0.5 *
    (2 * b[m] +
      (c[m] - a[m]) * u +
      (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u +
      (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3);
  return { x: mix(0), z: mix(1), w: mix(2) };
}

export const riverPath = (tall: boolean): readonly (readonly [number, number, number])[] =>
  tall ? RIVER.tall : RIVER.wide;

export interface Puff {
  /** Over the lip, and to the side, in shares of the mountain's height. */
  readonly up: number;
  readonly side: number;
  readonly size: number;
  readonly alpha: number;
}

/** One puff of smoke, `t` from 0 (in the throat) to 1 (gone): it slows as it climbs, leans with the wind and thins out. */
export function puffAt(t: number, seed: number): Puff {
  const P = LIFE.puffs;
  const q = Math.max(0, Math.min(1, t));
  const climb = 1 - (1 - q) ** 1.7;
  const [a, b] = P.grow;
  return {
    up: climb * P.rise,
    side: P.drift * q ** 1.5 + Math.sin(seed * 5 + q * 4) * 0.03 * q,
    size: a + (b - a) * climb,
    alpha: P.alpha * Math.min(1, q * 9) * (1 - q) ** 0.8,
  };
}

/** How far the egg rocks (radians) `t` seconds into its fit: three knocks, each a little weaker. */
export function eggRock(t: number): number {
  if (t < 0 || t > LIFE.egg.forS) return 0;
  const knock = t % (LIFE.egg.forS / 3);
  const k = 1 - Math.floor(t / (LIFE.egg.forS / 3)) * 0.25;
  return 0.26 * k * Math.exp(-knock * 4.5) * Math.sin(knock * 26);
}
