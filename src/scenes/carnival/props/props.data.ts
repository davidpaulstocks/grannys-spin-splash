/** Every number of the props: the beach ball's flight and its silent count. */

/** The props wait this long, ms of play, so the first half-minute stays about the gallery. */
export const PROPS_UNLOCK_MS = 35000;

export const BALL_RADIUS_PX = 42;
export const BALL_GRAVITY = 1250;
/** Air drag per second (the share of speed kept after a second). */
export const BALL_AIR_KEEP = 0.82;
export const BALL_WALL_BOUNCE = 0.82;
export const BALL_FLOOR_BOUNCE = 0.6;
/** Below this speed on the floor the ball has landed for good. */
export const BALL_REST_SPEED = 90;
/** A bolt of size 1 pushes the ball this fast, px/s, along its way plus this much upwards. */
export const BALL_KICK = 640;
export const BALL_LIFT = 330;
/** A knock counts only this long after the last counted one, ms (a held stream is one knock a beat). */
export const BALL_KNOCK_GAP_MS = 230;
/** The count shows only from this many knocks. */
export const BALL_SHOW_FROM = 3;
/** Where it starts: from the left edge, and how far above the floor line it rests (its radius). */
export const BALL_START_FROM_LEFT_PX = 150;
/** Gold each knock past the third pays. */
export const BALL_KNOCK_PAY = 6;
