/**
 * Where the wall's movers can be (the Concert's motion publishes it, the blaster crate reads it):
 * circles covering every path, kept by place so a stale footprint of another place is never used.
 */

import type { Body } from './motion.types';

let current: { readonly placeId: string; readonly circles: readonly Body[] } | null = null;

/** Publishes the circles the movers of `placeId` can sweep (empty to forget). */
export function setFootprint(placeId: string, circles: readonly Body[]): void {
  current = circles.length > 0 ? { placeId, circles } : null;
}

/** The circles the movers of `placeId` can sweep now. */
export function footprintOf(placeId: string): readonly Body[] {
  return current && current.placeId === placeId ? current.circles : [];
}

/** The circles the movers can sweep, whichever place is open (a Concert has one at a time). */
export function footprintNow(): readonly Body[] {
  return current ? current.circles : [];
}
