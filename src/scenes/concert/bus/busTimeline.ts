/** The ride's timeline (pure, unit-tested): which phases a ride has and how long each takes. */

import { RIDE_PHASES } from './busMap.data';

/** One phase of the ride. */
export type RidePhase = 'fadeIn' | 'linger' | 'toChest' | 'chest' | 'drive' | 'arrive' | 'fadeOut';

/** The phase lengths of a ride, ms: with a chest on the way or without. */
export function ridePhases(withChest: boolean): Readonly<Record<RidePhase, number>> {
  return withChest ? RIDE_PHASES.chest : RIDE_PHASES.plain;
}

/** The whole ride's length, ms (a blaster reveal after the chest opens is not counted). */
export function rideLength(withChest: boolean): number {
  const phases = ridePhases(withChest);
  return Object.values(phases).reduce((sum, ms) => sum + ms, 0);
}
