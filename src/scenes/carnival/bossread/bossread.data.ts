/** The boss shows what you did (docs/COMBAT_FEEL_2026-12-30.md, U7): every number. Lengths are logical px, times real ms. */

/** The kill switch; `?bossread=0` in a test link does the same for one page load. */
export const BOSSREAD_ON = true;
export const BOSSREAD_PARAM = 'bossread';

/** His hearts: big enough to be read on a phone (0.54 css px to a logical one at 390 wide). */
export const READ_HEARTS = {
  sizePx: { portrait: 54, landscape: 44 },
  gapPx: 9,
  badgePx: 50,
  /** Upright the row stands this much lower than the bar did, clear of his name. */
  dropPx: { portrait: 6, landscape: 0 },
} as const;

/** The shard that flies from the hit to the heart it breaks. */
export const SHARD = {
  ms: 180,
  px: 62,
  pool: 4,
  /** The most hearts one hit sends a shard to. */
  most: 3,
  /** It bows this far off the straight way, as a share of it. */
  bow: 0.16,
  turns: 1.2,
  depth: 73,
} as const;

/** The painted star stamped on him where he was hit. */
export const STAMP = {
  /** Its width for a hit that takes nothing, and for one that takes `fullShare` of his health or more. */
  px: 120,
  bigPx: 260,
  fullShare: 0.2,
  popMs: 40,
  holdMs: 80,
  goneMs: 120,
  white: 0xffffff,
  gold: 0xffd34d,
  depth: 44,
} as const;

/** What comes off him with each whole heart: it tumbles toward the eye. */
export const PIECE = {
  pool: 3,
  ms: 900,
  /** Its width as it comes off, and as it passes the eye. */
  px: 110,
  nearPx: 340,
  /** Up first, then down past the bottom of the picture. */
  risePx: 120,
  sidePx: 170,
  turns: 1.4,
  /** It fades over the last share of its way. */
  fadeFrom: 0.82,
  depth: 58,
} as const;

/** He is knocked back along the throw once the blow's hold is over, on top of his swing. */
export const RECOIL = { px: 40, smaller: 0.08, outMs: 50, ms: 200 } as const;

/** A hit that takes a whole heart holds him, and leaves him white, this long. */
export const HEART_BLOW = { holdMs: 120, whiteMs: 66 } as const;

/** The last blow: the one hit that holds the world. */
export const LAST_BLOW = {
  holdMs: 240,
  slowMs: 400,
  /** The painted impact frame comes out of the white flash. */
  impactFromMs: 34,
  impactMs: 66,
  depth: 95,
} as const;

/** A bolt's landing on him is looked for this far past its way (as `sceneHosts.routeBolt` does). */
export const PAST_PX = 40;
/** Over him a bomb goes this much quicker, so the point that counts is reached soon after his edge. */
export const OVER_PACE = 1.8;
