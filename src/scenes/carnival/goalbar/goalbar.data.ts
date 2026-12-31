/** The one goal bar (owner, 2026-12-29: "it's confusing to keep flashing up the free Fern message... a visible progress"): every number of it. */

/** The kill switch: false puts the corner cage's pips, the spark-to-lock and the repeated banner back as they were. `?goalbar=0` does the same in a test build. */
export const GOALBAR_ON = true;
export const GOALBAR_PARAM = 'goalbar';

export const GOALBAR = {
  /** Padlock milestones on the bar (a cage has three). */
  locks: 3,
  /** Bar thickness, the face's cage, the milestones' size, px (logical). */
  barH: { landscape: 34, portrait: 38 },
  faceD: { landscape: 62, portrait: 70 },
  lockPx: { landscape: 38, portrait: 42 },
  /** The widest the bar grows, px. */
  maxW: 900,
  /** The air between the bar and the pause button, and the hearts, px. */
  gapPx: 14,
  /** Counter text size, px. */
  countPx: { landscape: 22, portrait: 24 },
  depth: 68,
  outline: 4,
  /** How short of full the bar stays until it is full. */
  shortOfFull: 0.02,
  /** The shown fill catches up with the real one at this share a second. */
  catchUp: 0.9,
  /** Fade in / out, ms. */
  fadeMs: 260,
  /** Flying pieces: pool size (phones fewer), flight time, arc height, size px (a bigger one for a creature that took several hits). */
  pieces: { cap: 8, capLow: 4, flightMs: 460, arcPx: 70, small: 24, big: 38 },
  /** The bar's bounce when a piece lands: scale added, decay per second. */
  bounce: { add: 0.22, decay: 7 },
  /** A padlock milestone cracking: swell, ms. */
  crackMs: 420,
  /** The first-ever run's picture lesson (no words): total ms, and the share of it the bar is held big and centred. */
  intro: { ms: 3000, pieces: 3, scale: 1.45 },
} as const;
