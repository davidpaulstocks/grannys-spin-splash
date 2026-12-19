/**
 * Fairground motion for the Concert's wall (owner, 2026-12-18: "if the targets don't move it's not
 * really great target practice... we need more movement and dynamism"): every number of it. The
 * kinds are in motion.types.ts, the rules in motionRules.ts, railRules.ts and motionPlan.ts.
 */

import type { MotionKind } from './motion.types';

/** A moving instrument pays this many times the usual (it is harder to keep going). Modest on purpose: the economy model ignores it. */
export const MOVER_PAY = 1.5;
/** No more than this share of a band moves at once. */
export const MAX_MOVING_SHARE = 0.5;

/** The fastest any instrument travels, px a second: a mouse, and a finger (slower). */
export const MAX_SPEED_PX_S = 78;
export const FINGER_MAX_SPEED_PX_S = 52;
/** A finger's rides are also this much slower than the base pace. */
export const FINGER_PACE = 0.72;

/** Base cycle times, seconds: a slide, a bob, an orbit. */
export const PERIOD_S: Record<'sway' | 'bob' | 'orbit', number> = {
  sway: 3.6,
  bob: 3.2,
  orbit: 5.2,
};
/** A belt's speed, px a second (and a finger's), and how much of a cell either side of the cut a seat fades over. */
export const BELT_SPEED_PX_S = 30;
export const FINGER_BELT_SPEED_PX_S = 21;
export const BELT_FADE_CELLS = 0.4;
/** A belt seat this faint or fainter is out of reach. */
export const BELT_DUCK_ALPHA = 0.6;

/** A pop-up: ducked this long, up this long, and the ducking and rising each take this long, ms (a finger gets longer up). */
export const POP_DOWN_MS = 3000;
export const POP_UP_MS = 2500;
export const FINGER_POP_UP_MS = 3200;
export const POP_EASE_MS = 280;
/** Down, a pop-up is this size and this opaque and sits this far (a share of its radius) lower. */
export const POP_DOWN_SCALE = 0.2;
export const POP_DOWN_ALPHA = 0.35;
export const POP_DOWN_DROP = 0.55;
/** A pop-up this far up (0 to 1) can be hit. */
export const POP_HITTABLE = 0.7;

/** A rail is never shorter or longer than these (each way), px. */
export const MIN_RANGE_PX = 16;
export const MAX_RANGE_PX = 64;
/** A gap kept between a mover's path and anything else, px. */
export const RAIL_MARGIN_PX = 6;
/** A belt needs this many seats in its row. */
export const MIN_BELT_SEATS = 3;

/** A newly seated musician is still for the first this long; a new layout's movers ease in over this long after the slide, ms. */
export const RAMP_IN_MS = 700;

/** One rule of a place's list: what moves, from how many musicians, and (when fixed) which seat. */
export interface MotionRule {
  readonly kind: MotionKind;
  readonly fromSeated: number;
  readonly seat?: number;
}

/** What each of the first places has (by place index); the rest use `laterRules`. */
export const PLACE_RULES: readonly (readonly MotionRule[])[] = [
  // Garden: every musician moves gently from the moment it sits down (a first player's minute is target practice, not a still life).
  [
    { kind: 'sway', fromSeated: 1, seat: 0 },
    { kind: 'bob', fromSeated: 2, seat: 1 },
    { kind: 'sway', fromSeated: 3, seat: 2 },
    { kind: 'bob', fromSeated: 4, seat: 3 },
    { kind: 'sway', fromSeated: 5, seat: 4 },
  ],
  // Kitchen: two, a slide and a bob.
  [
    { kind: 'sway', fromSeated: 4 },
    { kind: 'bob', fromSeated: 6 },
    { kind: 'pendulum', fromSeated: 8 },
  ],
  // Workshop: a belt, and a slider.
  [
    { kind: 'conveyor', fromSeated: 5 },
    { kind: 'sway', fromSeated: 4 },
    { kind: 'toss', fromSeated: 7 },
  ],
  // Toy Shop: an orbit and a belt.
  [
    { kind: 'orbit', fromSeated: 4 },
    { kind: 'conveyor', fromSeated: 5 },
    { kind: 'sway', fromSeated: 8 },
    { kind: 'zigzag', fromSeated: 8 },
    { kind: 'ricochet', fromSeated: 10 },
  ],
];

/** The first place index that has pop-ups (the eighth place), and the index from which it has two. */
export const POP_FROM_PLACE = 7;
export const SECOND_POP_FROM_PLACE = 12;

/** The crate's figure-8: how far each way it goes (x and y), a share of its free room it may use, its cycle in seconds, and the least room worth drifting in. */
export const CRATE_DRIFT_X_PX = 30;
export const CRATE_DRIFT_Y_PX = 15;
export const CRATE_DRIFT_ROOM_SHARE = 0.6;
export const CRATE_DRIFT_PERIOD_S = 9;
export const CRATE_DRIFT_MIN_ROOM_PX = 14;

/** An orbit's ellipse needs at least this much height, px; and a swept area is covered by circles this far apart (a share of the body's radius). */
export const MIN_ORBIT_RY_PX = 14;
export const COVER_STEP_SHARE = 0.8;
