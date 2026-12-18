/**
 * How long the water takes to reach a target, whatever the screen's shape (the owner, 2026-12-18:
 * on a wide screen "the targets feel really close so it is easy to hit everything", while an
 * upright phone "feels like skill-based target practice"). The water's speed is fixed, so a short
 * throw is over in a blink. Here the farthest row of the wall always takes the same time to reach,
 * the nearer ones a share of it by distance, and a shot never flies faster than its natural speed.
 */

/** Seconds for water to reach the wall's farthest row (an upright phone's natural figure). */
export const FLIGHT_FAR_SECONDS = 0.62;
/** No shot is slowed below this flight, and none is held longer than the maximum (a shot at the sky). */
export const FLIGHT_MIN_SECONDS = 0.1;
export const FLIGHT_MAX_SECONDS = 0.9;
/** A slowed shot sags below its aim by this share of its distance, so the throw reads as an arc. */
export const FLIGHT_ARC_SHARE = 0.06;
/** A shot counts as slowed when its flight is this much longer than its natural one. */
export const FLIGHT_STRETCH_EPSILON = 1.03;
/** The farthest row is never nearer than this, px, from the muzzle. */
export const FLIGHT_MIN_FAR_PX = 120;
