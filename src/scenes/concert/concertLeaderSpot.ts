/**
 * Where the Concert's caged bandleader stands (pure, so it is unit-tested). The show keeps it on the
 * strip beside Granny, which in the Concert is exactly where the left buy buttons are (the Kitchen
 * stacks two there), so the cage sat behind them. Here it stands at the left edge of the screen,
 * its feet just above the top of the left buttons, clear of the rig, the buttons and the HUD.
 */

import { view } from '../../utils/view';
import { LEADER_HEIGHT, wallBottomFor, type LeaderSpot } from '../show/leaderRules';
import { buyBarLayout } from './buyBarLayout';
import { concertHudLayout } from './concertHudLayout';

/** The top of the left lane's highest button: the cage must stand above this. */
export function leftStackTop(): number {
  const rects = Object.values(buyBarLayout().buttons).filter(
    (r) => r.x + r.width / 2 < view.centreX,
  );
  return rects.length > 0 ? Math.min(...rects.map((r) => r.y)) : view.bottom;
}

/**
 * The leader's spot: in the HUD's cage slot at the top left, where the eye goes for the goal and
 * well away from the buttons (a cage among the buttons read as one, 2026-12-18).
 */
export function concertLeaderSpot(_wallBottom: number): LeaderSpot {
  const { cage } = concertHudLayout(view);
  return {
    x: cage.x + cage.width / 2,
    footY: cage.y + cage.height,
    height: Math.min(LEADER_HEIGHT, cage.height),
    cageWidth: cage.width,
    cageHeight: cage.height,
  };
}

/** The spot for the place `worldId`. */
export function concertLeaderSpotFor(worldId: string): LeaderSpot {
  return concertLeaderSpot(wallBottomFor(worldId));
}
