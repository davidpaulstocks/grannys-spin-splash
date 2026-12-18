/** The numbers of the Concert's padlocks (ConcertPadlocks, ConcertClimax): the waiting glow, the hint rings and the climax. */

/** While a padlock waits for the whole band, it glows and the missing instruments are ringed this often, ms. */
export const WAITING_PULSE_MS = 900;
/** The glow on the waiting padlock reaches this far, px. */
export const WAITING_GLOW_REACH = 70;
/** A hint ring: its stroke, how far outside the instrument it starts, how much it grows and for how long, ms. */
export const HINT_RING = {
  stroke: 6,
  pad: 8,
  growth: 1.35,
  ms: 700,
  alpha: 0.95,
  radius: 64,
} as const;
/** The hint rings stand just over the instruments. */
export const HINT_RING_DEPTH = 12;
/** A press skips the climax from this long after the third padlock's full band, ms. */
export const CLIMAX_SKIP_MS = 1000;
/** After the climax's Frenzy the freed bandleader bows this long before the bus comes, ms (none when skipped). */
export const CLIMAX_BOW_MS = 380;
/** The climax's coin rain starts this long after it begins, ms. */
export const CLIMAX_RAIN_AT_MS = 400;
/** The next place's pictures are fetched from the moment this many padlocks are broken. */
export const PREFETCH_FROM_PADLOCKS = 1;
