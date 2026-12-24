/**
 * Every number of the purse (the owner, 2026-12-23: "SHOW THE MONEY. This should feel like you're
 * getting RICH"; docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md): a fat money bag with the gold held beside it,
 * under the next launcher's bar, and the next launcher's price on a gold tag under its ring. Every coin
 * flies into the bag; the bag bulges as the bar fills, jiggles as coins land, trembles when nearly
 * full, shakes at READY, and deflates while it pays. Sizes are logical px; times real ms.
 */

export const PURSE = {
  /** The bag's height at rest (it is drawn this tall, then bulged). */
  bagPx: 56,
  /** Bulge: wider by this much and taller by this much when the bar is full. */
  bulgeW: 0.3,
  bulgeH: 0.12,
  /** A coin's arrival squashes it this much over `jiggleMs`. */
  jiggle: 0.08,
  jiggleMs: 120,
  /** From this share of the bar it trembles (radians, Hz) with two coins peeking out of its mouth. */
  trembleFrom: 0.9,
  tremble: (2 * Math.PI) / 180,
  trembleHz: 8,
  /** At READY it shakes hard (radians, Hz) and throws glints this often. */
  shake: (7 * Math.PI) / 180,
  shakeHz: 14,
  glintMs: 160,
  /** While paying it shrinks to this share of its bulge. */
  deflate: 0.82,
  /** The number: Sunny Gold on Ink, this far right of the bag; each digit that changes hops this high and settles. */
  numberGapPx: 6,
  hopPx: 4,
  hopMs: 140,
  /** The shown number eases toward the gold held with this time constant, and is redrawn at most this often. */
  easeMs: 160,
  refreshMs: 50,
  /** At most this many characters in any number of money ("950", "12.4K", "1.2M", "3.4B"). */
  maxChars: 5,
  /** READY: the tag and the purse pulse together this much at this rate (in step with the READY glow). */
  readyPulse: 0.07,
  readyHz: 3,
  /** Over the bar (69), under the hearts (71). */
  depth: 70,
} as const;

/** The price tag: a gold tag with an Ink rim (Mint Green at READY), a coin and the price in Ink. */
export const TAG = {
  hPx: 38,
  padPx: 10,
  coinPx: 26,
  gapPx: 4,
  rimPx: 4,
  /** Tilted, hanging under the ring. */
  tilt: (-8 * Math.PI) / 180,
  belowRingPx: 2,
  /** Plates are baked in width steps of this many px. */
  stepPx: 12,
} as const;

/**
 * The next target (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 6.2): through a staged purchase the ring is
 * empty and the bar drains to nothing; `atMs` after the catch the next launcher's shape pops into the
 * ring, its price tag drops onto it and swings once, and the gold left over pours from the purse into
 * the bar (coins fly from the bag, a sparkle rides the gold's edge). All inside 600 ms of the catch.
 */
export const NEXT = {
  atMs: 250,
  /** The shape's pop (a back ease), the pour's ease, and the tag's drop and swing (radians), ms. */
  popMs: 260,
  pourMs: 300,
  tagMs: 360,
  tagDropPx: 26,
  tagSwing: 0.2,
  /** The show must have run this long before its end counts as the catch; after `maxWaitMs` it happens anyway. */
  minShowMs: 400,
  maxWaitMs: 6000,
  /** Coins that fly from the bag to the bar as the pour starts (half on a low-power device), and a sparkle this often. */
  coins: 6,
  glintEveryMs: 50,
} as const;

/**
 * Gold in three sizes (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md section 1): a piece flying to the purse is
 * drawn by what it is worth against the next launcher's price, so more money looks like more: under
 * `barFrom` a coin, from it a gold bar, from `bagFrom` a money bag (the purse's own pictures).
 */
export const GOLD_PIECES = {
  barFrom: 0.03,
  bagFrom: 0.15,
  /** A bar's and a bag's size as it flies out and as it lands: shares of its baked picture. */
  scale: { bar: [1.35, 1.05], bag: [0.86, 0.68] } as Readonly<
    Record<'bar' | 'bag', readonly [number, number]>
  >,
  /** The same with the painted bits (`purseArt.data.ts`, once they are in): how tall, logical px. */
  paintedPx: { bar: [34, 27], bag: [44, 35] } as Readonly<
    Record<'bar' | 'bag', readonly [number, number]>
  >,
} as const;
