/** Small helpers the set pieces' moves share: easing, a steady hash, the field's size, where a piece waits off screen. */

import type { Bounds, Motion } from '../behaviours';
import { REST_PX } from './setPieceMotion.data';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const smooth = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
/** A steady 0..1 number from a piece's own seed and an index. */
export const hash = (seed: number, i: number): number => {
  const s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
export const width = (b: Bounds): number => b.right - b.left;
export const height = (b: Bounds): number => b.bottom - b.top;
/** Where a piece waits beyond the `side` edge (-1 left, 1 right). */
export const restX = (side: number, b: Bounds, size: number): number =>
  side < 0 ? b.left - size / 2 - REST_PX : b.right + size / 2 + REST_PX;
/** A lane's middle kept far enough inside the field that a swing of `reach` either way stays on it. */
export function fitY(y: number, b: Bounds, size: number, reach: number): number {
  const lo = b.top + size / 2 + reach;
  const hi = b.bottom - size / 2 - reach;
  return hi > lo ? Math.min(hi, Math.max(lo, y)) : (lo + hi) / 2;
}
export const floorOf = (b: Bounds, size: number): number => b.bottom - size / 2;
/** How much of a piece coming down over the top edge is seen: nothing while it is above the screen, all once it is mostly in. */
export const fromAbove = (y: number, b: Bounds, size: number): number =>
  clamp01((y - (b.top - size * 0.66)) / (size * 0.4));
/** A crossing made of `passes` straight runs with a turn between: which run, how far along it, and its two ends. */
export function passOf(
  m: Motion,
  t: number,
  cross: number,
  turn: number,
  b: Bounds,
  size: number,
): { k: number; u: number; a: number; z: number } {
  const span = cross + turn;
  const k = Math.floor(Math.max(0, t) / span);
  const fromLeft = (k % 2 === 0) === m.dir > 0;
  return {
    k,
    u: t < 0 ? 0 : (t - k * span) / cross,
    a: restX(fromLeft ? -1 : 1, b, size),
    z: restX(fromLeft ? 1 : -1, b, size),
  };
}
