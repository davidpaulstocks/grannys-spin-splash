/**
 * Every number of the gold count-up (the owner, 2026-12-24: "wouldn't it be better if the gold actually
 * accumulated, like counted up, to make it feel like you're earning a specific amount based on
 * performance rather than just a generic treasure chest sprite showing as full").
 *
 * The villain's gold is the shop's own `villainGold`, or with the new win a share of his blaster's price (`shop/purse.curve.data.ts`): it is cut into a fixed base and
 * four parts that follow how the fight went. Each part's score runs 0 to 1 and a middling player
 * scores 0.5 on every one, so the middling total is the old figure: `BASE + 0.5 x sum(weights) = 1`.
 * A flawless fight pays `BASE + sum(weights)` = 1.475 times it; a scrape-through about 0.65.
 * The middling marks are assumptions (no playtest has measured them yet), kept here to retune.
 */

/** The share of the villain's gold every win pays whatever the performance. */
export const PAYOUT_BASE = 0.525;

/** The most each part adds, as a share of the villain's gold (sum 0.95). */
export const PAYOUT_WEIGHTS = {
  hearts: 0.3,
  bullseye: 0.25,
  chain: 0.2,
  speed: 0.2,
} as const;

export type PayoutPart = keyof typeof PAYOUT_WEIGHTS;

/** The order the parts add in on the count-up. */
export const PART_ORDER: readonly PayoutPart[] = ['hearts', 'bullseye', 'chain', 'speed'];

/** What a middling player does (each scores 0.5 here). */
export const PAYOUT_MID = {
  /** Hearts kept out of three: two (three scores 1, one scores 0). */
  hearts: 2,
  /** The share of this round's pops that were bullseyes (PERFECT!): twice this scores 1. */
  bullseyeShare: 0.15,
  /** Fewer pops than this this round: the bullseye share is not read (scores 0.5). */
  bullseyeMinPops: 4,
  /** The longest chain this round: one link scores 0, twice this less one scores 1. */
  chain: 3,
  /** The fight's length as a share of the villain's patience (`BOSS_GIVE_UP_MS`): this or quicker scores 1 ... */
  fastShare: 0.2,
  /** ... this scores 0.5 ... */
  midShare: 0.45,
} as const;

/** The count-up's beats, ms after the villain is beaten (his fall takes 2,000 before the cage comes: never longer; compressed after playtest 25f). */
export const COUNT = {
  /** The card swells in here, as his chest lands. */
  inAtMs: 300,
  inMs: 160,
  /** The base counts up from 0 over this long. */
  baseMs: 420,
  /** Each part's row pops in and its gold adds over this long. */
  rowMs: 180,
  /** The stamp lands this long after the last row; the card holds, then fades. */
  stampGapMs: 80,
  holdMs: 240,
  fadeMs: 160,
  /** The whole thing never runs past this (the skip ends it sooner). */
  maxMs: 1700,
  /** The base's count steps (a tick each; the parts add in one step each). */
  baseSteps: 6,
} as const;

/** The padlock's own small count-up: the burst's gold counting up over the lock. */
export const LOCK_COUNT = {
  countMs: 620,
  steps: 5,
  holdMs: 360,
  fadeMs: 220,
  /** It stands this far above the lock, px. */
  liftPx: 70,
} as const;

/** The card's look, logical px. */
export const COUNT_LOOK = {
  /** The big number stands this far down the stage (top 0, play line 1); upright lower, clear of the purse. */
  numberAt: { landscape: 0.24, portrait: 0.34 },
  /** Rows start this far under the number, this far apart. */
  rowGapPx: 66,
  rowStepPx: 50,
  /** A row's icon is this tall. */
  iconPx: 40,
  /** The stamp's flash ring and swell. */
  stampSwell: 1.28,
  /** Coins that fly with each count step (fewer on a slow phone). */
  stepCoins: 3,
  stepCoinsLow: 1,
  depth: 74,
} as const;
