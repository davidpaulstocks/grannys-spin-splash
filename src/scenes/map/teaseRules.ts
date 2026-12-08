/**
 * Which places beyond the next one show their caged bandleader (pure, unit-tested): as Granny
 * walks near a place that is still for later, the one waiting there fades in beside it; when she
 * walks away it fades out. At most TEASE_MAX at once, nearest first, with a gap between coming
 * near and going away so one does not flicker at the edge.
 */

import type { Point } from './mapRules';

/** A bandleader shows within this many px of Granny's feet, and stays until she is this far. */
export const TEASE_NEAR_PX = 520;
export const TEASE_FAR_PX = 700;
/** The most that show at once. */
export const TEASE_MAX = 3;

/** A candidate: a place for later, and where it is. */
export interface TeasePlace extends Point {
  readonly id: string;
}

/** The ids that should show now, given those showing already, nearest first. */
export function teaseWanted(
  feet: Point,
  later: readonly TeasePlace[],
  showing: ReadonlySet<string>,
): readonly string[] {
  return later
    .map((p) => ({ id: p.id, dist: Math.hypot(p.x - feet.x, p.y - feet.y) }))
    .filter((p) => p.dist <= (showing.has(p.id) ? TEASE_FAR_PX : TEASE_NEAR_PX))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, TEASE_MAX)
    .map((p) => p.id);
}
