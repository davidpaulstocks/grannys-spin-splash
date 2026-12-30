/**
 * BIG SURPRISES (the owner, 2026-12-30: "big random things that bounce across the screen... Fruit Ninja,
 * but very character driven... a pair of Granny's bloomers that would block the screen that you'd have
 * to bash"). A few times a wave ONE big painted character of the world bounces across the field (it takes
 * several splashes to burst, then flies off with a shower of coins) or a big thing flaps across and
 * blocks the view until it is bashed. Never hurts: only the existing bosses and minions take hearts.
 * Every number is here; `BIG_SURPRISE_ON` false (or `?surprise=0` where test links work) removes it all.
 */

/** The kill switch. */
export const BIG_SURPRISE_ON = true;
export const BIG_PARAM = 'surprise';

/** When they come: per wave, as the share of the wave's things thrown (the wave's own clock). */
export const BIG_SCHEDULE = {
  /** The first wave of a place: at this share thrown (never for a first-ever player's Garden: they wait for wave two). */
  wave1At: 0.7,
  /** Wave two: at this share. */
  wave2At: 0.4,
  /** Wave three and on: first at this share, and a second at `secondAt` with this chance. */
  laterAt: 0.3,
  secondAt: 0.8,
  secondChance: 0.5,
  /** No two closer than this, ms of play, counted from the end of the one before. */
  apartMs: 9_000,
  /** Asked again this often when due but not allowed (or the picture not here yet), ms. */
  retryMs: 500,
} as const;

/** The entrance: a shadow grows on the floor and chevrons flash at the edge it comes from, this long, ms. */
export const BIG_CUE = {
  warnMs: 1_100,
  /** The word shouted as it comes in (the roster row may name its own). */
  words: ['WHOA!', 'LOOK OUT!', 'WHAT IS THAT?!', 'HERE IT COMES!'],
  blockWords: ["WHAT'S THAT?!", 'BASH IT!', 'IT FLAPS!'],
  depth: 11.7,
  shadowDepth: 3.5,
} as const;

/** The bouncing one. */
export const BIG_BOUNCE = {
  /** Its width as a share of the view's width (sideways, upright: it is drawn 22 to 35% of an upright view). */
  widthShare: { landscape: [0.17, 0.22], portrait: [0.27, 0.34] } as const,
  /** Splashes to burst it. */
  hits: [3, 5] as readonly [number, number],
  /** It crosses in this long, ms, with this many bounces. */
  crossMs: 6_800,
  hops: 4,
  /** The floor it lands on, share of the play area's height from its top. */
  floorShare: 0.86,
  /** How high the first bounce goes, share of the space above the floor. */
  ampShare: 0.62,
  /** Each bounce is this much lower than the one before. */
  ampDecay: 0.1,
  /** It turns this many full turns over the crossing. */
  turns: 1.5,
  /** A splash knocks it back this share of its crossing. */
  knockBack: 0.045,
  /** The hit circle, share of its width. */
  hitShare: 0.5,
} as const;

/** The big flapping thing that blocks the view. */
export const BIG_BLOCK = {
  widthShare: { landscape: [0.34, 0.4], portrait: [0.58, 0.68] } as const,
  hits: [4, 6] as readonly [number, number],
  crossMs: 9_500,
  /** Its middle height, share of the play area's height from its top, and how far it bobs, share. */
  rowShare: 0.46,
  bobShare: 0.07,
  /** It flaps: swings this far, radians, this often, ms. */
  flapRad: 0.28,
  flapMs: 520,
  knockBack: 0.035,
  hitShare: 0.42,
} as const;

/** What a splash and the burst pay, as multiples of a plain creature's pop (see `bigPay`). */
export const BIG_PAY = {
  perHitPops: 0.5,
  burstPops: 7,
  /** A hit counts as this many links of the chain; the burst this many more. */
  burstChain: 3,
  /** Coins that rain on the burst (an upright view, fewer). */
  rain: 16,
  /** Used for the base gold when the field has nothing to read. */
  fallbackGold: 30,
} as const;

/** The burst: it flies off like this, ms. */
export const BIG_EXIT = {
  flyMs: 650,
  turns: 2,
  /** An unbroken one that leaves: it waves goodbye this long, ms, and pays nothing more. */
  byeMs: 350,
  freezeMs: 80,
} as const;

/** Prop ids (negative, far from the conga's, the rain's and the golden creature's). */
export const BIG_ID = -73_000;
