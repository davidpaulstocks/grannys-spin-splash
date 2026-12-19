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
/** A press skips the climax from this long after the third padlock's full band, ms (the skip icon appears then). */
export const CLIMAX_SKIP_MS = 800;
/**
 * The climax ends by itself this long after the third padlock's full band, ms: the Frenzy's
 * remaining pay is paid at once, as a skip does, then the bandleader bows and the bus is called, so
 * it is over by about 2.4 s (it was the Frenzy's whole 2.5 s plus the bow, about 2.9 s, and a press
 * could only skip from 1 s once the cage had burst).
 */
export const CLIMAX_MAX_MS = 2000;
/** After the climax's Frenzy the freed bandleader bows this long before the bus comes, ms (none when skipped). */
export const CLIMAX_BOW_MS = 380;
/** The climax's coin rain starts this long after it begins, ms. */
export const CLIMAX_RAIN_AT_MS = 400;
/** The next place's pictures are fetched from the moment this many padlocks are broken. */
export const PREFETCH_FROM_PADLOCKS = 1;

/** The skip pictogram: half its size px, depth, and its distance from the screen's bottom edge, px. */
export const SKIP_HINT = { half: 26, depth: 9000, fromBottom: 330 } as const;
