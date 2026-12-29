/**
 * THE CALM GARDEN (docs/GARDEN_CALM_2026-12-29.md): every number of the slower, emptier first world. The
 * owner, after playing: "way too much happening on the screen at all times... you want to be able to see
 * them in flight for a little while before they hit things." Lengths are logical px, times as named.
 */

import type { ArcBand, ArcRow } from '../depthfire/depthfire.data';

/** The kill switch: false (or `?calm=0` where test links work) is the Garden as it was. */
export const GARDEN_CALM_ON = true;
export const CALM_PLACE = 'garden';
export const CALM_PARAM = 'calm';

/** The bomb's flight: longer, higher arcs. */
export const CALM_ARCS: Readonly<Record<ArcBand, ArcRow>> = {
  lob: { apex: 0.6, s: 0.95, perU: 0.45, splash: 1.3 },
  throw: { apex: 0.42, s: 0.85, perU: 0.4, splash: 1 },
  zinger: { apex: 0.26, s: 0.9, perU: 0.4, splash: 1 },
};
export const CALM_FLIGHT = {
  /** No flight is longer: any, on the boss, the first shots of a session, s. */
  capS: { any: 1.45, boss: 0.85, first: 0.8 },
  /** The furthest ahead a moving creature is led, s. */
  leadMaxS: 1.6,
  /** The bomb's size on the back line against at the pouch, and how much larger it is drawn throughout. */
  farScale: 0.78,
  drawn: 1.35,
  /** Its trail covers this long of its way, s, and never less than this, px. */
  trailS: 0.16,
  trailMinPx: 120,
  /** It follows what it was aimed at by at most this many radians a second, and this share of its way. */
  turnPerS: 0.9,
  stretch: 0.25,
  /** What it was aimed at lies within this of the aimed spot, beyond its own body, px. */
  chasePx: 30,
  /** It can touch things only in this last stretch of its way, px (it comes down from above). */
  livePx: 46,
} as const;

/** The waves, by wave slot (3 is the golden parade): what each throws in all, how many come together, the gap between, their speed. */
export const CALM_WAVES = {
  landscape: [17, 18, 0, 25, 27],
  portrait: [15, 16, 0, 22, 24],
  group: [1, 1, 1, 2, 2],
  gapMs: [1900, 1700, 1500, 1500, 1400],
  speed: [0.62, 0.66, 0.7, 0.72, 0.75],
  /** Thrown at the first instant. */
  open: 1,
  /** An empty wall waits this long for the next one, ms: a breath, not a gap. */
  emptyMs: 1100,
  timeoutMs: 55000,
  parade: { balloons: 3, fillers: 2, timeoutMs: 14000 },
  /** The most on the stage at once, singers counted; and beside the villain. */
  most: { landscape: 5, portrait: 4 },
  bossMost: 2,
  /** The pack that teaches the held pull (it was twelve), and how many must stand for the hand to show. */
  pack: { cols: 2, rows: 2 },
  packDemo: 3,
  /** It comes when at most this many others are out, or this long into the wave, ms. */
  packRoom: { landscape: 2, portrait: 1 },
  packWaitMs: 3500,
  /** The balloons that cross between two waves (they were three), and none with this many out. */
  flock: { size: 1, skipAlive: 2 },
  /** A still player is left alone this many times longer, and the pile the lure makes is this small (it was six). */
  idle: { slower: 2.2, pile: 3 },
  /** Creatures a rainbow waits for (there are never the old five about). */
  rainbowCrowd: 3,
  singers: 1,
  /** Things thrown up in an arc rise and fall at this share of their old speed. */
  hang: 0.68,
  /** Gold and chain time make up for fewer creatures. */
  gold: 3,
  comboMs: 3400,
  /** Stars: three with at most this many gone, two from this share splashed. */
  threeStarGone: 1,
  twoStarShare: 0.6,
} as const;

/** The one-big-thing-at-a-time rule (`moments/busyBudget.ts`), ms. */
export const BUSY = {
  /** Quiet after a big moment has ended before the next may begin. */
  gapMs: 5500,
  /** From one padlock to the next. */
  lockGapMs: 27000,
  /** A padlock waits for its turn no longer than this. */
  lockWaitMaxMs: 3000,
  /** How long each kind holds the stage. */
  holds: {
    pop: 700,
    word: 800,
    rainbow: 2600,
    runner: 6000,
    lock: 2200,
    level: 1200,
    golden: 6000,
    surprise: 6000,
    gift: 5000,
    swoop: 6000,
  },
  /** At least this long between two of the same kind. */
  again: {
    word: 12000,
    rainbow: 45000,
    runner: 60000,
    swoop: 40000,
    level: 20000,
    golden: 60000,
    gift: 30000,
  },
} as const;

/** Shouts that say what the callouts already say. */
export const CALM_QUIET: readonly string[] = ['PERFECT!', 'BIGGER SPLASH!', 'COMBO!'];

/** Effects, as shares of what they were. */
export const CALM_FX = {
  splash: 0.5,
  confetti: 0.4,
  spray: 0.5,
  drops: 0.5,
  word: 0.72,
  wordMs: 0.7,
  words: 2,
  /** The padlock's burst: its size, and its stars and coins. */
  lock: 0.6,
  lockBits: 0.4,
} as const;

/** A first-ever player's opening: wave 1 is played out in the open before the villain comes back, ms. */
export const CALM_FIRST10 = { villainLatestMs: 60000, endMs: 80000 } as const;

/** Creatures that turn and dive at the band (HOLD THE LINE): later, rarer, and they may stay longer first. */
export const CALM_HOLD = { sessionFromS: 45, gapS: 10, outstayS: 9 } as const;
