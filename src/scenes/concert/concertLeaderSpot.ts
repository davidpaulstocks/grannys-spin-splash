/**
 * Where the Concert's caged bandleader stands (pure, so it is unit-tested). The show keeps it on the
 * strip beside Granny, which in the Concert is exactly where the left buy buttons are (the Kitchen
 * stacks two there), so the cage sat behind them. Here it stands at the left edge of the screen,
 * its feet just above the top of the left buttons, clear of the rig, the buttons and the HUD.
 */

import { view } from '../../utils/view';
import { cageSize } from '../show/cageRules';
import {
  LEADER_HEIGHT,
  LEADER_MIN_HEIGHT,
  wallBottomFor,
  type LeaderSpot,
} from '../show/leaderRules';
import { BUY_SAFE_MARGIN, buyBarLayout } from './buyBarLayout';

/** The gap kept between the cage's feet and the top of the buttons under it, px. */
export const LEADER_BUTTON_GAP = 10;

/** The top of the left lane's highest button: the cage must stand above this. */
export function leftStackTop(): number {
  const rects = Object.values(buyBarLayout().buttons).filter(
    (r) => r.x + r.width / 2 < view.centreX,
  );
  return rects.length > 0 ? Math.min(...rects.map((r) => r.y)) : view.bottom;
}

/** The leader's spot for a place whose wall ends at `wallBottom` on this screen. */
export function concertLeaderSpot(wallBottom: number): LeaderSpot {
  const footY = leftStackTop() - LEADER_BUTTON_GAP;
  const cage = cageSize(footY - wallBottom, LEADER_MIN_HEIGHT);
  return {
    x: view.left + BUY_SAFE_MARGIN + cage.width / 2,
    footY,
    height: Math.min(LEADER_HEIGHT, cage.height),
    cageWidth: cage.width,
    cageHeight: cage.height,
  };
}

/** The spot for the place `worldId`. */
export function concertLeaderSpotFor(worldId: string): LeaderSpot {
  return concertLeaderSpot(wallBottomFor(worldId));
}
