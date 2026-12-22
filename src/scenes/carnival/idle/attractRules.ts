/** Where a lured creature goes (pure, unit-tested): a spiral pile round the crosshair, and a step toward its slot. */

import { GOLDEN_ANGLE } from './idle.data';

/** Slot `i` of the pile: 0 is the crosshair itself, the rest wind outward so they overlap a little. */
export function pileSlot(i: number, spacing: number): { x: number; y: number } {
  const r = spacing * Math.sqrt(i);
  const a = i * GOLDEN_ANGLE;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

/** A step of at most `speed * dt` from (x, y) toward (tx, ty); lands exactly on it when close. */
export function stepToward(
  x: number,
  y: number,
  tx: number,
  ty: number,
  speed: number,
  dt: number,
): { x: number; y: number } {
  const dx = tx - x;
  const dy = ty - y;
  const d = Math.hypot(dx, dy);
  const step = speed * dt;
  if (d <= step || d === 0) return { x: tx, y: ty };
  return { x: x + (dx / d) * step, y: y + (dy / d) * step };
}
