/** HIDE AND SPLASH (the owner: "see creatures creeping out from behind a bush, and then maybe hiding back behind"): every number of the Garden's cat and mouse. Times ms, shares 0 to 1. */

/** The kill switch: false (or `?peek=0` where test links work) sends everything in along its own path again. */
export const GARDEN_PEEK_ON = true;
export const PEEK_PARAM = 'peek';
export const PEEK_PLACE = 'garden';

/** By wave of the round (the last entry serves any later one). */
export const PEEK = {
  /** The share of small creatures that play it (when a cover is free). */
  share: [1, 0.8, 0.65, 0.65, 0.65],
  /** How long one stands out in the open. */
  exposeMs: [3000, 2700, 2400, 2100, 1800],
  /** How often it comes out before it slips away for good. */
  trips: [3, 2, 2, 2, 2],
  /** The first time behind cover, before the leaves stir. */
  firstMs: 200,
  /** Leaves stir and ears and eyes show: the fair warning. */
  tellMs: 550,
  emergeMs: 380,
  duckMs: 320,
  hiddenMs: 850,
  /** How much of the creature shows past the leaves as a warning (ears and eyes). */
  tellShows: 0.34,
  /** A bomb already on its way to it holds it in the open, this much longer at most. */
  holdMs: 1700,
  /** Clear of the leaves by this share of its size. */
  clear: 0.3,
} as const;

/** The third cover, back on the lawn between the other two: the bush's own picture, seen smaller. */
export const HEDGE = {
  tall: { id: 'hedge', x: -0.12, z: -0.34, h: 0.1 },
  wide: { id: 'hedge', x: -0.14, z: -0.34, h: 0.2 },
} as const;
