/**
 * Where the Concert's caged bandleader stands (pure, so it is unit-tested). The show keeps it on the
 * strip beside Granny; in the Concert it stands in the HUD's cage slot at the top left.
 */

import { view } from '../../utils/view';
import { LEADER_HEIGHT, wallBottomFor, type LeaderSpot } from '../show/leaderRules';
import { concertHudLayout } from './concertHudLayout';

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
