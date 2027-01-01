/**
 * `CarnivalFire._fly`'s flight step with side walls: the plain steering (`payFlight.steerBolt`), then a
 * bounce if this frame's step would leave through the left or right edge of the play field. Imported
 * by `CarnivalFire` in place of `payFlight`'s two (it re-exports `landOnNothing`), so the fire needs
 * no new line.
 */

import { view } from '../../../utils/view';
import { BOLT_SPEED } from '../carnival.data';
import type { Bolt, Hittable } from '../controls/fire.types';
import { steerBolt as steerPlain } from '../launchers/payloads/payFlight';
import { trackClick } from '../deskclick/clickLock';
import { bounceOffWalls, type Walls } from './wallRules';
import { WALL } from './wallBounce.data';

export { landOnNothing } from '../launchers/payloads/payFlight';

/** Who hears a bounce (`WallBounceFx`, set while a Carnival scene runs). */
export const wallHooks: { bounced: ((b: Bolt, side: 'left' | 'right') => void) | null } = {
  bounced: null,
};

/** The play field's two walls now. */
export function fieldWalls(): Walls {
  return { left: view.left + WALL.insetPx, right: view.right - WALL.insetPx };
}

/** Steers bolt `b` as always, then bounces it off a side if its step this frame would leave the field. */
export function steerBolt(
  b: Bolt,
  things: readonly Hittable[],
  strength: number,
  dt: number,
): void {
  if (trackClick(b, things, dt)) return;
  steerPlain(b, things, strength, dt);
  if (!b.alive || b.held) return;
  const side = bounceOffWalls(b, BOLT_SPEED * dt * (b.speed ?? 1), fieldWalls(), view.width);
  if (side) wallHooks.bounced?.(b, side);
}
