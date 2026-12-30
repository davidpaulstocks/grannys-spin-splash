/** The length of a drag that counts toward a pull's power (pure, unit-tested). */

import type { PullLimits } from '../controls/pullMap';

/**
 * The plain length of the drag, or (a finger's `sideWeight`) the pull down plus only a small part of the sideways drag: a wide shot at a
 * near creature needs a big sideways drag and a short pull, which the plain length made impossible (it added the sideways drag to the power).
 */
export function pullLength(dx: number, dy: number, limits: Pick<PullLimits, 'sideWeight'>): number {
  const w = limits.sideWeight;
  return w === undefined ? Math.hypot(dx, dy) : Math.hypot(dx * w, Math.max(0, -dy));
}
