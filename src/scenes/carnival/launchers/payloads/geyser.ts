/**
 * The geyser (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: where its
 * columns stand (one at the burrow, three spread across it at stage 3, kept on the screen), how tall a
 * column is as it rises, stands and sinks, and what stands in it. Unit-tested in
 * `tests/unit/paySeekerGeyser.test.ts`; drawn by `GeyserFx.ts`.
 */

import { GEYSER } from './payload2.data';

/** The x of each of `n` columns erupting at `x`, `spacing` apart and centred on it, held inside `left`..`right`. */
export function columnXs(
  x: number,
  n: number,
  spacing: number,
  left: number,
  right: number,
): number[] {
  const half = GEYSER.widthPx / 2;
  const lo = left + half;
  const hi = Math.max(lo, right - half);
  return Array.from({ length: Math.max(1, Math.round(n)) }, (_, i) => {
    const off = (i - (Math.max(1, Math.round(n)) - 1) / 2) * spacing;
    return Math.max(lo, Math.min(hi, x + off));
  });
}

/** How much of its full height a column `age` s old of a `life` s life stands at (0 to 1): up quick, down at the end. */
export function columnShare(age: number, life: number): number {
  if (age <= 0 || age >= life) return 0;
  const up = Math.min(1, age / GEYSER.riseS);
  const down = Math.min(1, (life - age) / GEYSER.sinkS);
  return Math.min(up, down);
}

/**
 * Whether a thing at (x, y) of radius `r` stands in a column at `cx` reaching from `footY` up to `topY`:
 * its body overlaps the column's width and its height.
 */
export function inColumn(
  x: number,
  y: number,
  r: number,
  cx: number,
  footY: number,
  topY: number,
): boolean {
  return Math.abs(x - cx) <= GEYSER.widthPx / 2 + r && y - r <= footY && y + r >= topY;
}

/** Whether a thing last hit by a column at `seenAt` s (undefined: never) may be hit again at `age` s. */
export function columnMayHit(seenAt: number | undefined, age: number): boolean {
  return seenAt === undefined || age - seenAt >= GEYSER.tickS;
}
