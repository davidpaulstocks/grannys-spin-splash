/**
 * Flight time by distance (pure, unit-tested): a "depth profile" that maps how far a shot travels
 * to how long it takes, so the distance between shooter and target feels the same on every screen
 * shape. The profile is the muzzle's distance to the wall's farthest row.
 */

import {
  FLIGHT_ARC_SHARE,
  FLIGHT_FAR_SECONDS,
  FLIGHT_MAX_SECONDS,
  FLIGHT_MIN_FAR_PX,
  FLIGHT_MIN_SECONDS,
  FLIGHT_STRETCH_EPSILON,
} from './flight.data';

/** The distance, px, from the muzzle to the wall's farthest row. */
export interface FlightProfile {
  readonly farPx: number;
}

/** A profile for a muzzle at screen y `muzzleY` and a wall whose top edge is `wallTop`. */
export function flightProfile(muzzleY: number, wallTop: number): FlightProfile {
  return { farPx: Math.max(FLIGHT_MIN_FAR_PX, muzzleY - wallTop) };
}

/** The flight time the profile gives a shot of `distPx`, before the natural speed is considered. */
export function profileSeconds(profile: FlightProfile, distPx: number): number {
  const seconds = (FLIGHT_FAR_SECONDS * distPx) / profile.farPx;
  return Math.min(FLIGHT_MAX_SECONDS, Math.max(FLIGHT_MIN_SECONDS, seconds));
}

/** How long a shot of `distPx` flies: the profile's time, never less than the natural time (`naturalSeconds`). */
export function flightSeconds(
  profile: FlightProfile | null,
  distPx: number,
  naturalSeconds: number,
): number {
  if (!profile) return naturalSeconds;
  return Math.max(naturalSeconds, profileSeconds(profile, distPx));
}

/** True when the shot was slowed down from its natural flight. */
export function isSlowed(seconds: number, naturalSeconds: number): boolean {
  return seconds > naturalSeconds * FLIGHT_STRETCH_EPSILON;
}

/** The gravity (px/s^2) that makes a slowed shot sag by the arc share of its distance over `seconds`. */
export function arcGravity(distPx: number, seconds: number): number {
  return (2 * distPx * FLIGHT_ARC_SHARE) / (seconds * seconds);
}
