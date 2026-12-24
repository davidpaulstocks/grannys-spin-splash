/**
 * What a bolt meets in one frame's step (pure, unit-tested): the step is a short line, and a thing is
 * met when the line passes within the thing's radius plus the bolt's reach. Of everything met, the one
 * nearest the start of the step is hit, so a bolt never jumps over the creature in front.
 */

import { TOUCH_HIT_SCALE } from '../carnival.data';
import { boltSkips } from './boltFilter';
import type { Bolt, Hittable } from './fire.types';

/** A thing met: how far from its centre the step passed (`off`, px) and where along the step (`t`, 0 to 1). */
export interface SweepHit {
  readonly h: Hittable;
  readonly off: number;
  readonly t: number;
}

/**
 * The first thing bolt `b` meets as it moves by (`dx`, `dy`) with `reach` px to spare, or null. Things it
 * has already hit, and things its kind of shot flies over (`boltSkips`), are passed by. A finger's
 * creatures are a little bigger than a mouse's (`TOUCH_HIT_SCALE`).
 */
export function firstHit(
  b: Bolt,
  things: readonly Hittable[],
  dx: number,
  dy: number,
  reach: number,
  touch: boolean,
): SweepHit | null {
  const len2 = dx * dx + dy * dy || 1;
  let best: SweepHit | null = null;
  for (const h of things) {
    if (b.hits.has(h.id) || boltSkips(b, h)) continue;
    const t = Math.max(0, Math.min(1, ((h.x - b.x) * dx + (h.y - b.y) * dy) / len2));
    const off = Math.hypot(h.x - (b.x + dx * t), h.y - (b.y + dy * t));
    const rr = h.r * (touch && h.kind === 'target' ? TOUCH_HIT_SCALE : 1) + reach;
    if (off <= rr && (!best || t < best.t)) best = { h, off, t };
  }
  return best;
}
