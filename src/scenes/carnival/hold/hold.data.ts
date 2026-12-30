/**
 * HOLD THE LINE (docs/STRUCTURAL_EXPERIMENTS_2026-12-28.md section 2), every number of it: a creature that
 * is left unsplashed may dive off the wall at Granny (or come back as a dive, if it got away first), a pace scalar keeps the player near their
 * limit, and a knock-out costs the place. Dealt to half the sessions (`holdArm.ts`).
 */

/**
 * The kill switch: false deals nobody in and sends no tagged mark. Off since 2026-12-30 (docs/WP1_SYSTEMS_2026-12-30.md):
 * on 28a the arm measured worse at 180 s than its absence, and its six funnel names are retired.
 */
export const HOLD_ON = false;
/** The factor's name in `?arm=hold:on|off`. */
export const HOLD_FACTOR = 'hold';
/** The share of sessions dealt the arm. */
export const HOLD_SHARE = 0.5;

/** How dives behave in one stretch of the journey. */
export interface HoldTier {
  /** The last world number (1-based) this row covers. */
  readonly upTo: number;
  /** No dive before this much live play of the session, s. */
  readonly sessionFromS: number;
  /** No dive before this much play of the place, s. */
  readonly placeFromS: number;
  /** Dives on their way at once, at most. */
  readonly maxInAir: number;
  /** Least time between one dive and the next, s (divided by the pace). */
  readonly gapS: number;
  /** From the edge to Granny's hands, s (divided by the pace). */
  readonly flightS: number;
  /** The share of the creatures left unsplashed that dive (times the pace, at most 1). */
  readonly share: number;
}

export const HOLD_TIERS: readonly HoldTier[] = [
  { upTo: 1, sessionFromS: 16, placeFromS: 0, maxInAir: 1, gapS: 5, flightS: 3.3, share: 0.65 },
  { upTo: 2, sessionFromS: 0, placeFromS: 4, maxInAir: 2, gapS: 4, flightS: 2.8, share: 0.65 },
  { upTo: 25, sessionFromS: 0, placeFromS: 4, maxInAir: 3, gapS: 3, flightS: 2.4, share: 0.8 },
];

/** The first wave a first-ever player may meet a dive in, in world one. */
export const NEWCOMER_FROM_WAVE = 2;

/** The pace: up a little for a wave held without losing a heart, down for each heart lost. */
export const PACE = {
  start: 1,
  clean: 0.06,
  heart: -0.15,
  min: 0.85,
  max: 1.6,
  /** What a place restarted after a knock-out begins at. */
  restart: 0.9,
} as const;

/** The knock-out card's green retry presses itself after this long, ms. */
export const KO_RETRY_MS = 1500;
/** The landing warning is never shorter than this, s, whatever the pace. */
export const MIN_WARNING_S = 1.2;
/** A dive splashed in the air pays its creature's gold this many times. */
export const DIVE_PAY = 2;
/** A creature left unsplashed on the wall this long turns and dives, s (the lead's change of 2026-12-28: almost none ever get away). */
export const OUTSTAY_S = 4;
/** One that got away is gone this long before it comes back, s. */
export const RETURN_AFTER_S = 0.5;

/** The look and reach of a dive. */
export const DIVE_LOOK = {
  /** Never drawn smaller than this, px. */
  minPx: 130,
  /** Never bigger than this, px (it swells as it charges). */
  maxPx: 190,
  /** What a shot must come within: at least this, px, or this share of its size. */
  hitPx: 70,
  hitShare: 0.5,
  /** A creature that fell off the bottom jumps back this high above the play line, as a share of the stage. */
  jumpShare: 0.55,
  /** One that turns on the wall grows to its diving size over this long, s. */
  growS: 0.3,
  /** Its curve lifts this far above the straight line, px. */
  liftPx: 70,
} as const;

/** The session's first dive: a hand taps at it and it comes down beside Granny, costing nothing. */
export const HOLD_TEACH = { flightS: 3.2 } as const;

/** Hittable ids (clear of the shooters' -30000 down, which are never live beside these). */
export const HOLD_ID_BASE = -40000;
/** A heart lost within this long of a dive landing is the dive's, s. */
export const HOLD_HIT_WINDOW_S = 1.6;
