/** How a target grows for a finger that keeps missing it, and how far a touch counts (pure, unit-tested). */

import { GROW_AFTER_MS, GROW_MAX, GROW_RAMP_MS, TOUCH_HIT_SCALE } from './targetGrowth.data';

/** The drawn scale of a target that has stood unhit for `unhitMs`: 1 for a mouse, then 1 to `GROW_MAX` for a finger. */
export function growthScale(unhitMs: number, finger: boolean): number {
  if (!finger || unhitMs <= GROW_AFTER_MS) return 1;
  const t = Math.min(1, (unhitMs - GROW_AFTER_MS) / GROW_RAMP_MS);
  return 1 + (GROW_MAX - 1) * t;
}

/**
 * The radius a hit counts within: the drawn radius times the growth, and for a finger at least
 * `TOUCH_HIT_SCALE` times what is drawn.
 */
export function hitRadius(drawnRadius: number, growth: number, finger: boolean): number {
  return drawnRadius * (finger ? Math.max(growth, TOUCH_HIT_SCALE) : growth);
}

/** The unhit clock: counts while the target can be bought and has not been, starts over otherwise. */
export function nextUnhit(unhitMs: number, buyable: boolean, dtMs: number): number {
  return buyable ? unhitMs + Math.max(0, dtMs) : 0;
}
