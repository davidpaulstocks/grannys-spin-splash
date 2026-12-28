/**
 * RUSH (docs/UPLIFT_2026-12-25.md, bet 4): during the waves the caged villain throws aimed bombs at
 * Granny that she can shoot down. Every number of it lives here. Dealt to half the sessions.
 */

/** The kill switch: false deals nobody in (no bomb, no tagged mark). */
export const RUSH_ON = false;

/** The test link's factor name: `?arm=rush:on|off` forces the arm where test links work. */
export const RUSH_FACTOR = 'rush';

/** How the villain throws in one world. */
export interface RushTier {
  /** Seconds between throws, the least and the most (a fresh draw each time). */
  readonly gapMinS: number;
  readonly gapMaxS: number;
  /** Seconds from leaving the cage to reaching Granny's hands. */
  readonly flightS: number;
  /** Bombs thrown at once (the second leaves `pairGapS` after the first). */
  readonly count: number;
  /** Hearts that bombs may take in this world before he stops throwing (Infinity: no cap). */
  readonly maxHits: number;
  /** A knock-out can happen (the last heart can be taken). */
  readonly canKnockOut: boolean;
}

/**
 * By world number (1-based); the last row holds for every world after it. World one is gentle for a
 * newcomer: one bomb every 7 to 9 s, 3.2 s of flight (about 3 s from first sight to the hands), at most two hearts, never the third.
 */
export const RUSH_TIERS: readonly RushTier[] = [
  { gapMinS: 7, gapMaxS: 9, flightS: 3.2, count: 1, maxHits: 2, canKnockOut: false },
  { gapMinS: 5, gapMaxS: 7, flightS: 2.2, count: 1, maxHits: Infinity, canKnockOut: true },
  { gapMinS: 5, gapMaxS: 7, flightS: 2.1, count: 2, maxHits: Infinity, canKnockOut: true },
];

/** In world one the first bomb waits for this wave (the Garden's wave one is never bombed). */
export const FIRST_WAVE_IN_WORLD_ONE = 2;
/** The first throw of a world comes this soon once throwing is allowed, s (then the tier's gap). */
export const FIRST_GAP_S = 1;
/** From world two the first wave may be bombed, but never before this much of it has run, s. */
export const WAVE_SETTLE_S = 2.5;
/** Under gentle mode the gap between throws is this many times as long. */
export const GENTLE_GAP_SCALE = 2;
/** The second of a pair leaves this long after the first, s. */
export const PAIR_GAP_S = 0.6;
/** After a heart is lost, a knock-out's retry or anything else that holds the rush: bombs wait this long, s. */
export const AFTER_HIT_HOLD_S = 2;
/** A heart balloon follows a heart lost to a bomb after this long, s. */
export const BALLOON_AFTER_S = 1.2;
/** A heart lost within this long of a bomb landing is counted as the bomb's, s. */
export const HIT_WINDOW_S = 1.6;
/** A shot-down bomb pays this many times a boss missile's gold (the chain's own pay comes on top). */
export const SHOT_GOLD = 8;
/** The share of sessions dealt in. */
export const RUSH_SHARE = 0.5;
/** Live seconds of the session at which `rush-<arm>/alive-<s>/start` is sent. */
export const RUSH_ALIVE_MARKS_S: readonly number[] = [60, 180];
/** Hittable ids for the rush's bombs (clear of the boss pool's 100000 up and the fixtures' negatives). */
export const RUSH_ID_BASE = -20000;

/** After a level-up's wash or a pick, bombs wait this long, s (the wash also clears the ones in the air). */
export const POLISH_HOLD_S = 2;
