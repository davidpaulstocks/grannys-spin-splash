/**
 * Every timing, size and count of the show's big moments (a padlock breaking, and the climax of
 * the third star), in one place. Times are milliseconds. A phone (`LOW_POWER`) gets about a third
 * of the particles (`LOW_POWER_SHARE`) and no camera shake or full-screen flash.
 */

import { VISIT_PAY } from '../../../entities/visitor/visitorTuning.data';

/** The padlock bonus is a treat visitor's pay: VISIT_PAY.treatFraction of the visitor scale, at least minCoins. */
export const PADLOCK_BONUS_FRACTION = VISIT_PAY.treatFraction;
export const PADLOCK_BONUS_MIN = VISIT_PAY.minCoins;

/** How the scene freezes at an impact. */
export const HIT_STOP_MS = 120;

/** The star's comet: flight time, how far its path bows up, head size (as a multiple of the baked star), and the gap between trail dots. */
export const COMET = {
  flightMs: 430,
  bigFlightMs: 480,
  lift: 120,
  headScale: 1.1,
  bigHeadScale: 1.8,
  trailGapPx: 14,
  trailLifeMs: 380,
} as const;

/** A padlock being broken: how big it swells, how long, the crack, and the shards. */
export const LOCK_BREAK = {
  swell: 3.4,
  bigSwell: 4.8,
  swellMs: 200,
  bigSwellMs: 260,
  crackMs: 110,
  shards: 16,
  bigShards: 30,
  shardSpeed: 420,
  coinsFlown: 5,
  ringReach: 150,
  bigRingReach: 260,
} as const;

/** The cage shattering: a grid of pieces per layer, how fast they fly, and the camera shake. */
export const SHATTER = {
  cols: 4,
  rows: 3,
  speed: 520,
  speedSpread: 0.45,
  lift: 320,
  gravity: 1500,
  spin: 540,
  lifeMs: 1100,
  shakeMs: 380,
  shakeIntensity: 0.012,
  ringReach: 420,
} as const;

/** The leader's leap to the stage and its landing: the stage spot's height as a multiple of its home height, the leap, the bounce. */
export const LEADER_STAGE = {
  heightGain: 1.25,
  /** How far from Granny's middle it lands, px, toward its own side. */
  offsetX: 120,
  leapMs: 700,
  bounceMs: 220,
  bouncePx: 26,
  bowMs: 380,
  bowDeg: 12,
  /** The run to the rescued row after the bow, ms. */
  runMs: 650,
  danceGain: 3.2,
  danceSwayDeg: 7,
} as const;

/** The money: the water pours out of the bar as a fountain, the coin rain and its gold. */
export const MONEY = {
  pourMs: 1500,
  /** The pour pays the time bonus in this many chunks. */
  chunks: 8,
  fountainPerChunk: 12,
  fountainSpeed: 520,
  rainPerSecond: 95,
  rainFallMs: 1250,
  rainSpin: 360,
} as const;

/** What may be on screen at once (and on a phone). */
export const CAPS = {
  /** Coins, shards, trail dots and sparks share one pool. */
  particles: 240,
  /** Cage fragments (both layers). */
  fragments: SHATTER.cols * SHATTER.rows * 2,
  /** Rings at a time. */
  rings: 6,
} as const;

/** A phone gets this share of the particles, a third of the fragment grid's rows and no shake or full-screen flash. */
export const LOW_POWER_SHARE = 0.34;

/** The gold of the show's big moments. */
export const GOLD = 0xffd23c;
export const GOLD_DEEP = 0xe89a1c;
export const GOLD_PALE = 0xfff0a8;

/** The full-screen gold flash: how bright, how long. */
export const FLASH = { alpha: 0.32, ms: 260, glowReach: 3.2, glowMs: 420 } as const;

/** The depth of everything here: above the wall and the HUD, under the end card and the introduction. */
export const CLIMAX_DEPTH = 300;

/** The cage's rattle when a padlock breaks, degrees each way (a plain rattle is 3). */
export const BIG_RATTLE_DEG = 6;

/** How much a star swells in the HUD as its comet leaves (a padlock's, then the third's), as a multiple of its size. */
export const PADLOCK_STAR_SWELL = 2;
export const THIRD_STAR_SWELL = 2.6;

/** A press fast-forwards the climax only this long after the third star, so the shattering and the leap (done by about 1.9 s) are always seen first, ms. */
export const SKIP_UNLOCK_MS = 2000;
