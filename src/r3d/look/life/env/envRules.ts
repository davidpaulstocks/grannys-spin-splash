/** The scenery life's pure rules (unit-tested): where a landmark stands, and how many bits a place's weather makes. */

import type { Stage } from '../../../diorama/dioramaRules';
import { LANDMARK, LOW_SHARE, type WeatherRow } from './env.data';

/** The side a landmark stands on: its sign is kept, its distance from the middle is held between `minNx` and `maxNx`. */
export function sideOf(nx: number): number {
  const m = Math.min(LANDMARK.maxNx, Math.max(LANDMARK.minNx, Math.abs(nx)));
  return (nx < 0 ? -1 : 1) * m;
}

export interface Spot {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly h: number;
}

/** The landmark's centre and size in world units: `k` is how much one unit shows at its depth (so it shows `w` of the view's width). */
export function landmarkSpot(s: Stage, nx: number, w: number, k: number, zs: number): Spot {
  const width = (w * s.width * (s.tall ? LANDMARK.tallScale : 1)) / k;
  const height = (width * LANDMARK.px.h) / LANDMARK.px.w;
  const x = (sideOf(nx) * s.width) / 2 / k;
  return { x, y: s.floorY + height / 2 - height * LANDMARK.sink, z: zs * s.d, w: width, h: height };
}

/** Bits to make this frame from a rate (carries the remainder; a slow phone makes `LOW_SHARE` of the rate). */
export function bitsDue(row: Pick<WeatherRow, 'rate'>, dt: number, carry: number, low: boolean): { n: number; carry: number } {
  const c = carry + dt * row.rate * (low ? LOW_SHARE : 1);
  const n = Math.floor(c);
  return { n, carry: c - n };
}

/**
 * Where to split the stage's index list for a landmark at depth `zs` (a share of the eye's distance): the first triangle, after skipping the
 * lawn's flat strips, that stands nearer than the landmark. Returns an index count (a multiple of 3): everything before it is behind the landmark.
 */
export function splitIndex(
  pos: ArrayLike<number>,
  idx: ArrayLike<number>,
  floorY: number,
  d: number,
  zs: number,
): number {
  const z0 = zs * d;
  const flat = d * 0.02;
  for (let i = 0; i + 2 < idx.length; i += 3) {
    const a = (idx[i] ?? 0) * 3;
    const b = (idx[i + 1] ?? 0) * 3;
    const c = (idx[i + 2] ?? 0) * 3;
    const on =
      Math.abs((pos[a + 1] ?? 0) - floorY) < flat &&
      Math.abs((pos[b + 1] ?? 0) - floorY) < flat &&
      Math.abs((pos[c + 1] ?? 0) - floorY) < flat;
    if (on) continue;
    const z = ((pos[a + 2] ?? 0) + (pos[b + 2] ?? 0) + (pos[c + 2] ?? 0)) / 3;
    if (z > z0) return i;
  }
  return idx.length;
}
