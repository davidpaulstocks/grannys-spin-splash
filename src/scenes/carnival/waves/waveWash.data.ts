/** The wash that ends a wave: every number (docs: the owner, "how best to get rid of them so players start afresh?"). */

export const WASH = {
  /** The sweep of water across the field, ms: the last creature leaves this long after the first. */
  sweepMs: 500,
  /** The empty wall before the next wave's first creature, ms (a fresh start). */
  freshStartMs: 600,
  /** A wave is over when its quota is out and this many or fewer are left (they are washed away). */
  maxLeft: 2,
  /** ...once none has been thrown for this long, ms. */
  straggleMs: 1200,
  /** The wipe's band: width as a share of the view's width, its opacity and its depth. */
  bandShare: 0.22,
  bandAlpha: 0.38,
  /** How soft its sides are (the power of a sine across it: higher is softer, a sheen of water, not a strip). */
  bandSoftness: 1.6,
  depth: 40,
  /** A washed creature's coins are paid at this share of its normal gold (no chain, no bonus, no words). */
  paySlice: 1,
  droplets: 5,
} as const;
