/**
 * Every number of the picture-only answer to "why am I fighting?" (the owner, 2026-12-23): the caged
 * singer calls for help as each wave begins, every creature splashed sends a spark to the cage, and the
 * padlock the sparks are for fills a ring of dots until it lights up to be splashed. No words.
 */

/** The ring of dots round the next padlock: how many, how far out (a share of the padlock's height), how big. */
export const DOTS = {
  count: 8,
  radiusShare: 1.2,
  minRadiusPx: 30,
  dotPx: 12,
  /** A dot just lit swells by this and settles over `popMs`. */
  pop: 0.8,
  popMs: 260,
  /** Over the creatures (10) and under the effects (30). */
  depth: 13,
  /** An unlit dot is pale at this alpha (it shows on the cage's dark bars); a lit one gold. */
  unlitAlpha: 0.7,
} as const;

/** The sparks from a splashed creature to the cage. */
export const SPARKS = {
  /** At most this many in flight (a chain's burst sends one each until they run out). */
  cap: 12,
  flightMs: 420,
  /** They arc this far up off the straight line, px, and shrink to this share of their size. */
  arcPx: 70,
  endScale: 0.45,
  sizePx: 22,
  depth: 31,
} as const;

/** The call for help: as each wave begins, and once the cage has landed in its corner. */
export const CALL = {
  /** How long the singer pleads (the cage steps forward, it trembles, tears fly), ms. */
  ms: 1100,
  /** How hard it trembles (`ArcStage.setCower`), and the tears: how many, how soon, how far. */
  cower: 1,
  tears: 2,
  tearEveryMs: 200,
  tearPower: 0.6,
  /** The cage rattles this many px while the singer calls. */
  rattlePx: 6,
  /** No two calls closer than this, ms. */
  minGapMs: 6000,
} as const;
