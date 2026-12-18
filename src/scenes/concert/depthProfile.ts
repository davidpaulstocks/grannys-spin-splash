/**
 * The Concert's depth profile for the screen it is on (pure over the view and the wall's area):
 * how far the water has to travel to the wall's far row from the barrel's muzzle, so
 * the flight times come out the same on a wide desktop and an upright phone.
 */

import { flightProfile, type FlightProfile } from '../../entities/waterParticle/flightRules';
import type { Rect } from '../game/gigLayout';
import { restMuzzleY } from '../show/rig/rigRules';

/** What the profile needs of the view. */
export interface ViewBox {
  readonly bottom: number;
  readonly height: number;
  readonly portrait: boolean;
}

/** The profile for a wall in `wall` seen from the rig standing in `box`. */
export function depthProfileFor(box: ViewBox, wall: Rect): FlightProfile {
  return flightProfile(restMuzzleY(box.bottom, box.height, box.portrait), wall.y);
}
