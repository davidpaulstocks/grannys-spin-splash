/** The paper theatre's cues (docs/GARDEN_FIRST30_2026-12-29.md, D): cut card, seen a little. All of it is shader or pose arithmetic: no draw, no triangle, no picture. */

/** The kill switch (`?paper=0` in a test link). */
export const PAPER_ON = true;

export const PAPER = {
  /** The cut edge drawn round painted flats and props: how strong (0 none, 1 full), and what it multiplies the paint by. */
  rim: 0.6,
  rimInk: [0.5, 0.42, 0.44],
  /** How far into the picture it reaches: the blur the edge is read through (mip levels). */
  rimBias: 1.6,
  /** The scenery leans on its stick: the lean at the top of the view, a share of the view's height, and one lean's length, s. */
  sway: 0.0032,
  swayS: 5.5,
  /** A splashed creature rocks like card: radians at its height, rocks in one hit, and how fast it dies in flight (per s). */
  wobble: 0.16,
  rocks: 2.5,
  flightHz: 4.2,
  flightFade: 4.5,
} as const;
