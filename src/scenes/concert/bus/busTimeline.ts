/** The ride's timeline (pure, unit-tested): which phases a ride has and how long each takes. */

import { FIRST_SKIP_FROM_MS, RIDE_PHASES, SKIP_FROM_MS } from './busMap.data';

/** One phase of the ride. */
export type RidePhase = 'fadeIn' | 'linger' | 'toChest' | 'chest' | 'drive' | 'arrive' | 'fadeOut';

/** The phase lengths of a ride, ms: with a chest on the way or without; slower for the first ride of a session. */
export function ridePhases(withChest: boolean, first = false): Readonly<Record<RidePhase, number>> {
  if (first) return withChest ? RIDE_PHASES.firstChest : RIDE_PHASES.firstPlain;
  return withChest ? RIDE_PHASES.chest : RIDE_PHASES.plain;
}

/** The whole ride's length, ms (a blaster reveal after the chest opens is not counted). */
export function rideLength(withChest: boolean, first = false): number {
  const phases = ridePhases(withChest, first);
  return Object.values(phases).reduce((sum, ms) => sum + ms, 0);
}

/** True when a tap may skip the rest of the ride, `elapsedMs` after it began. */
export function skipAllowed(elapsedMs: number, first: boolean): boolean {
  return elapsedMs >= (first ? FIRST_SKIP_FROM_MS : SKIP_FROM_MS);
}
