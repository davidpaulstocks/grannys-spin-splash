/** The chain at the hit (docs/COMBAT_FEEL_2026-12-30.md, U12): the count is stamped where the bomb struck and flies to its place beside the launcher. Times are real ms. */

/** The kill switch; `?chainfeel=0` in a test link does the same for one page load. */
export const CHAINFEEL_ON = true;
export const CHAINFEEL_PARAM = 'chainfeel';

export const STAMP = {
  /** It is stamped this long after the bomb touches, once the white and the squash have been seen. */
  delayMs: 70,
  /** From the stamp to its place by the launcher. */
  flyMs: 300,
  /** It stands at the hit for this much of that, landing big and settling. */
  standMs: 110,
  /** Over the point struck, px, so the splat does not hide it. */
  upPx: 22,
  /** Its size against its size at rest: as it lands, and once settled. */
  land: 1.7,
  settled: 1.15,
} as const;

/** What a long chain adds to the bomb: a glow in the link's colour, then a rainbow behind it. */
export const STREAK_BOMB = {
  glowFrom: 5,
  glowRadii: 2.5,
  rainbowFrom: 8,
  /** A drop of colour every so many px flown; its size against the bomb's, and its life. */
  everyPx: 15,
  size: 0.62,
  lifeMs: 380,
  pool: 26,
  depth: 44.65,
} as const;

/** A finger's buzz at a link: this long, and longer with each, ms. */
export const STREAK_BUZZ = { from: 2, ms: 8, perLink: 2, maxMs: 28 } as const;

/** A chain of this many or more that is broken gets two soft falling notes. */
export const BROKEN = { from: 3, high: 0.75, low: 0.56, gain: 0.2, gapS: 0.09 } as const;
