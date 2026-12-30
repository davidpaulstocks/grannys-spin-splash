/**
 * A finger's bomb that comes down within a finger's width of a creature it did not touch counts as touching it. A thumb cannot
 * judge a mover's lead to a few pixels, and the old rule flew over (or past) a creature a fingertip away.
 */

import type { CarnivalFire } from '../CarnivalFire';
import type { Bolt, Hittable } from '../controls/fire.types';
import type { DepthFire } from '../depthfire/DepthFire';
import { TOUCHFIX } from './touchfix.data';
import { fixing, logicalFor } from './touchfixRules';

/** The creature a bomb that came down at `at` is caught by: the nearest body within `pad` px past its edge (null: none). */
export function caughtBy(
  at: { x: number; y: number },
  things: readonly Hittable[],
  pad: number,
  chasedId: number | null = null,
): Hittable | null {
  let best: Hittable | null = null;
  let least = Infinity;
  for (const h of things) {
    if (h.kind !== 'target' || !h.ref) continue;
    const gap = Math.hypot(h.x - at.x, h.y - at.y) - h.r;
    const reach = h.id === chasedId ? pad * TOUCHFIX.catchChasedMul : pad;
    if (gap <= reach && gap < least) {
      least = gap;
      best = h;
    }
  }
  return best;
}

/** Wraps `live.onLand`: a bomb that touched nothing may still catch a creature beside where it fell. */
export function attachLandCatch(live: DepthFire, fire: CarnivalFire): void {
  const prev = live.onLand;
  live.onLand = (b: Bolt, f, u) => {
    prev?.(b, f, u);
    if (!fixing() || b.hits.size > 0 || b.cageOnly || b.onlyId !== undefined) return;
    const h = caughtBy(b, fire.host.hittables(), logicalFor(TOUCHFIX.catchCssPx), f.chase?.id ?? null);
    if (!h) return;
    b.hits.add(h.id);
    fire.host.onHit(h, b, 0, b.x, b.y);
  };
}
