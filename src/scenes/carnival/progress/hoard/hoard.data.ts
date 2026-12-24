/**
 * Every number of the villain's hoard (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md sections 3 and 8;
 * owner-delegated, 2026-12-24: the hoard shows on and near the villain's health bar from a world's first
 * second and pays in three known parts, 15% at two thirds of his health, 15% at one third and 70% at
 * his fall, the same `villainGold` total as before: no inflation). Logical px and ms.
 */

/** The share of the villain's gold each snapped link lets fall, and the health shares at which the links snap (first, second). */
export const HOARD_PARTS = { linkShare: 0.15, linksAt: [2 / 3, 1 / 3] } as const;

/** The small chest at the bar's left end (and in its place before the villain comes). */
export const HOARD_CHEST = {
  /** Its height, px, by orientation. */
  hPx: { landscape: 50, portrait: 56 },
  /** Its middle stands this far left of the bar's left end, px (half over the bar's end cap). */
  insetPx: 14,
  /** It glints once every this many ms (never a flash: one soft sparkle). */
  glintEveryMs: 6000,
  glintMs: 520,
  /** It bobs this many px over this period, ms. */
  bobPx: 2,
  bobMs: 2200,
  /** It fades in over this long once the cold open lets go, and out when it is spent. */
  fadeMs: 300,
  /** A link that snaps throws its halves and the gold for this long. */
  snapMs: 520,
  /** How many coins fly from it to the purse when a link snaps (fewer on a slow phone). */
  partCoins: 7,
  partCoinsLow: 4,
} as const;

/** The two chain links on the bar: their size, px. */
export const HOARD_LINK = { wPx: 22, hPx: 30 } as const;

/** The spill at the villain's fall (ms after the frame he is beaten): it ends before the cage comes (2,600). */
export const SPILL = {
  dropAtMs: 260,
  landAtMs: 520,
  /** The lid's states swap over this long after it lands. */
  lidMs: 240,
  /** The pieces fly out from here until `flyMs` later. */
  outAtMs: 560,
  flyMs: 380,
  /** Whatever has not been splashed flies to the purse by itself here; the chest tips and fades after. */
  collectAtMs: 2400,
  fadeMs: 200,
  /** Pieces thrown out (fewer on a slow phone). */
  pieces: 12,
  piecesLow: 8,
  /** A splash this close bursts a piece, px; a bomb in flight bursts what comes this close to it. */
  catchPx: 90,
  pathPx: 60,
  /** The big chest's height, px, and how far above it the pieces hang (a share of the stage's height). */
  chestPx: { landscape: 150, portrait: 170 },
  archShare: 0.32,
  /** It keeps this far under the boss's bar and in from the stage's sides, px, and is never smaller than this. */
  hudClearPx: 50,
  minArchPx: 90,
  /** A piece's height, px, by kind; it bobs this much. */
  piecePx: { coin: 44, bar: 52, bag: 62 },
  bobPx: 6,
  /** The chest stands this far down the stage (top of the stage 0, the play line 1). */
  chestAt: 0.78,
} as const;

/** Depth: over the creatures and the falling villain, under the HUD and the stickers. */
export const HOARD_DEPTH = { bar: 71, spill: 52 } as const;
