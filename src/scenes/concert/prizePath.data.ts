/** The prize path's numbers: a step is a padlock broken, and every fifth step is a Gold Record. */
export const PRIZE_EVERY = 5;
/** Steps already given on a fresh save (the endowed-progress head start). */
export const PATH_HEAD_START = 1;
/** Steps drawn on the path at once: the current one with this many behind it and ahead of it. */
export const PATH_STEPS_BEHIND = 2;
export const PATH_STEPS_AHEAD = 7;
/** Seconds of the band's income every prize pays on top of what it is, times the record's rarity. */
export const PRIZE_BONUS_S = 15;
/** Seconds of income a coin chest (and, until gold seats exist, a golden musician) pays. */
export const PRIZE_CHEST_S = 60;
/** Blaster rungs a blaster prize gives at once. */
export const PRIZE_BLASTER_RUNGS = 1;
/** The Gold Record's coin multipliers by rarity (common, rare, epic, legendary). */
export const RECORD_COIN_MULT = [1, 2, 4, 8] as const;
/** The calculated final odds of each rarity after the three climbs (sums to 1). */
export const RECORD_FINAL_ODDS = [0.091, 0.458, 0.385, 0.066] as const;
/** The average coin multiplier a record pays: the sum of each rarity's odds times its multiplier. */
export const RECORD_AVG_MULT = RECORD_COIN_MULT.reduce(
  (s, m, i) => s + m * RECORD_FINAL_ODDS[i],
  0,
);

export type PrizeKind = 'blaster' | 'paint' | 'granny' | 'golden' | 'coins';

export interface PrizeContents {
  readonly kind: PrizeKind;
  /** The water paint a `paint` prize gives. */
  readonly paintId?: string;
  /** The granny a `granny` prize gives. */
  readonly grannyId?: string;
}

/** The first ten prizes in order (step 5, 10, ...). From the eleventh, two blasters and a coin chest take turns. */
export const PRIZE_TABLE: readonly PrizeContents[] = [
  { kind: 'blaster' },
  { kind: 'paint', paintId: 'rainbow' },
  { kind: 'granny', grannyId: 'punk' },
  { kind: 'golden' },
  { kind: 'granny', grannyId: 'joy' },
  { kind: 'blaster' },
  { kind: 'paint', paintId: 'gold' },
  { kind: 'granny', grannyId: 'priya' },
  { kind: 'blaster' },
  { kind: 'granny', grannyId: 'mei' },
];

/** Taps the Gold Record reveal gives to climb a rarity, and the chance each tap climbs from common, rare and epic. */
export const RECORD_TAPS = 3;
export const RECORD_UP_CHANCE = [0.55, 0.4, 0.3] as const;
/** A tap that does not come by itself arrives this often, ms. */
export const RECORD_AUTO_TAP_MS = 350;
/** The first record a player ever opens climbs twice and then stays (true is a climb), so everyone sees how it works. */
export const FIRST_RECORD_SCRIPT = [true, true, false] as const;

/** The record's shake in px by pips filled (0 to 4), how often it shakes, ms, and the pips from which it glows. */
export const SHAKE_PX = [0, 1.5, 3, 5, 8] as const;
export const SHAKE_EVERY_MS = 2200;
export const GLOW_AT_PIPS = 4;
