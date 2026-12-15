/**
 * Pure rules for the touch ease: which multipliers a show gets for a player using a finger. The
 * numbers live in `touchEase.data.ts`. `fingerPlayer` is injected so the rules are unit-tested.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { TOUCH_EASE, TOUCH_EASE_FROM_PLACE } from './touchEase.data';

/** The multipliers one show gets; all 1 when there is no ease. */
export interface TouchEase {
  readonly health: number;
  readonly fill: number;
  readonly time: number;
}

/** No ease: the desktop, the Garden and the Grand Finale. */
export const NO_TOUCH_EASE: TouchEase = { health: 1, fill: 1, time: 1 };

/**
 * The ease for the place `worldId` for a player who is (or is not) using a finger. Callers pass
 * `LOW_POWER` (config.ts), the game's "a touchscreen whose main pointer is a finger" flag.
 */
export function touchEaseFor(worldId: string, fingerPlayer: boolean): TouchEase {
  if (!fingerPlayer) return NO_TOUCH_EASE;
  const index = MAP_PLACES.findIndex((place) => place.id === worldId);
  if (index < TOUCH_EASE_FROM_PLACE) return NO_TOUCH_EASE;
  return { health: TOUCH_EASE.healthScale, fill: TOUCH_EASE.fillScale, time: TOUCH_EASE.timeScale };
}
