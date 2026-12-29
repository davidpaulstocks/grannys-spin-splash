/** What a bomb does to the plants (pure, unit-tested). */

import type { Cover } from '../../../r3d/diorama/occluderRules';
import { BEDS, LEAVES } from './clarity.data';

/** How far (x, y) is from the middle of `c`'s leaves: 1 is their edge. */
export const leafShare = (c: Cover, x: number, y: number): number =>
  Math.hypot((x - c.x) / Math.max(1, c.rx), (y - c.y) / Math.max(1, c.ry));

/** How hard a landing at (x, y) shakes `c`: 0 when it is not near. */
export function landForce(c: Cover, x: number, y: number): number {
  const far = leafShare(c, x, y);
  if (far <= 1) return LEAVES.inside;
  return far <= LEAVES.near ? LEAVES.beside : 0;
}

/** Whether (`sx`, `sy`), shares of the view, is in a flower bed. */
export const inBed = (sx: number, sy: number, tall: boolean): boolean =>
  (tall ? BEDS.tall : BEDS.wide).some(([l, t, r, b]) => sx >= l && sx <= r && sy >= t && sy <= b);
