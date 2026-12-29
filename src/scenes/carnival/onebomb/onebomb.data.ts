/**
 * One bomb a throw (docs/GARDEN_ONEBOMB_2026-12-29.md; the owner: "one projectile and you see its flight
 * and you see whether it hits or misses the target"). Whatever the blaster, a throw is one bomb that ends
 * at the first thing it meets, or on the lawn. Every number of it is here.
 */

import type { LauncherId } from '../launchers/launcher.types';

/** The kill switch: false and every blaster throws as it did. `?onebomb=0` in a test-link build. */
export const ONEBOMB_ON = true;
export const ONEBOMB_PARAM = 'onebomb';
/** Where it plays (another world joins by its id here; its arcs need depth firing there too). */
export const ONEBOMB_PLACES: readonly string[] = ['garden'];

/** What is left of a blaster's own way of throwing: its bomb's size and what a hit pays, against the plain bomb. */
export interface OneRow {
  readonly size: number;
  readonly pay: number;
}
const LIGHT: OneRow = { size: 1, pay: 1 };
const MIDDLE: OneRow = { size: 1.08, pay: 1.1 };
const HEAVY: OneRow = { size: 1.18, pay: 1.2 };
/** Blasters that threw many or splashed wide are the heavy ones. */
export const ONE_ROWS: Readonly<Partial<Record<LauncherId, OneRow>>> = {
  bomb: LIGHT,
  puddle: LIGHT,
  rapid: MIDDLE,
  bouncer: MIDDLE,
  piercer: MIDDLE,
  triple: MIDDLE,
  seeker: MIDDLE,
  sticky: MIDDLE,
  boomerang: MIDDLE,
};
export const ONE_ROW_ELSE = HEAVY;

export const ONE = {
  /** The bomb against the plain one before (easier to follow), and the most a power-up may swell it. */
  size: 1.1,
  sizeMax: 1.7,
  /** Each stage up the ladder pays this much more a hit. */
  payPerStage: 0.05,
  /** Every hit in the Garden pays this much more (upright, sideways): one creature a throw, where chains and splashes took several. Measured so that a place pays about what it did. */
  pay: { upright: 2.8, sideways: 4 },
  /** A throw is meant for a creature when it is aimed this near its body, px (upright, a thumb; sideways, a mouse): nearer to none it is a miss. */
  aimPx: { upright: 52, sideways: 30 },
  /** A pull draws at once, or nearly. */
  drawMs: 150,
  /** While the golden frenzy runs (its blasts are off) and for the hit after a gift's blast: a hit pays this many times. */
  frenzyPay: 4,
  giftPay: 3,
} as const;

/** The hits in a row that shout each callout (`moments/`), smallest first, and that earn a rainbow. */
export const ONE_CALLOUTS: readonly number[] = [3, 5, 8, 12, 18];
export const ONE_RAINBOW = { first: 6, later: 10, opening: 6 } as const;

/** The looks: one clear thing at a time. */
export const ONE_FX = {
  /** Droplets of a pop, confetti and coins against before; a pop's coins never more than this. */
  splash: 0.5,
  confetti: 0.4,
  drops: 0.7,
  coins: 4,
  /** Pops' coins are at most this many before (a bigger burst is a celebration and is left alone). */
  popCoinsTo: 16,
  /** Floating numbers at once, their size, and how far over the creature they start, px. */
  words: 2,
  word: 0.72,
  wordLiftPx: 34,
  /** The first pop's stars. */
  firstPop: 0.35,
  /** Drops thrown at the eye by a 3D landing. */
  landing3d: 5,
  /** How long a drop of the bomb's trail lasts at most, s. */
  trailLifeS: 0.18,
} as const;

/** The soft light round the bomb in flight (one baked picture under it), against the bomb's own radius; it comes up over the first `inFrom` to `inTo` of the way. */
export const ONE_HALO = {
  bakePx: 64,
  radii: 1.9,
  depth: 44.7,
  alpha: 0.85,
  inFrom: 0.12,
  inTo: 0.3,
} as const;

/** Where a miss comes down: a clear splash crown and rings on the grass. */
export const ONE_MISS = {
  crown: 1.05,
  ring: 1.5,
  lifeS: 0.75,
  drops: 5,
  dropsLow: 3,
  /** The arc of a throw at nothing leans onto the lawn within this long, s. */
  leanS: 0.25,
  /** No throw lands nearer the picture's side than this, px. */
  sidePx: 30,
} as const;

/** The count of hits in a row, beside the launcher. */
export const ONE_STREAK = {
  from: 2,
  depth: 72,
  scale: 1.5,
  swell: 0.45,
  swellMs: 220,
  fadeMs: 320,
  /** From the launcher's muzzle, px (sideways / upright). */
  at: [
    [150, 30],
    [150, 40],
  ] as readonly (readonly [number, number])[],
} as const;

/** The dives at Granny, against before: a bomb takes one creature and is a second in the air, so fewer turn on her, further apart and slower. */
export const ONE_DIVES = { share: 0.55, gap: 1.5, flight: 1.2 } as const;
