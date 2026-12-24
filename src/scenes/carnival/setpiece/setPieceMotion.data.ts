/**
 * Every number of the set pieces' moves. Times are seconds and do not change with the screen's
 * width, so a dash takes as long on a phone as on a desktop; distances are shares of the playfield.
 */

/** A piece waits this far beyond the screen's edge (inside the field's leave margin, so it is not taken for gone). */
export const REST_PX = 40;
/** A piece drawn smaller than this is a critter: it gets one more pass, a little slower. */
export const SMALL_PX = 110;

/** Zoom: a warning, then straight dashes across, lower each time, with a turn off screen between them. */
export const ZOOM = { warn: 0.9, cross: 1.25, crossSmall: 1.5, turn: 0.75, passes: 3 };
/** Loom: it comes on from far away, growing; then holds; then rushes up past the camera. */
export const LOOM = {
  approach: 5,
  hold: 1.6,
  fade: 0.4,
  fadeIn: 0.45,
  far: 0.32,
  sway: 0.15,
  yFar: 0.2,
  yNear: 0.5,
  exitSpeed: 1900,
  exitSwell: 0.5,
};
/** Swing: lowered on a rope from above the screen, it swings to and fro, then is hauled up. */
export const SWING = { warn: 0.6, lower: 0.7, period: 2.3, swings: 3, raise: 0.6, theta: 1.05 };
/** Hop: big bounds along the floor, there and back. */
export const HOP = {
  warn: 0.7,
  hopS: 0.7,
  hopsWide: 5,
  hopsNarrow: 4,
  turn: 0.6,
  height: 0.48,
  heightMax: 240,
};
/** Sidestep: a quick step, a pause, now and then a step back. */
export const SIDESTEP = { warn: 0.7, cycle: 0.9, step: 0.36, stepsAcross: 4.2, hop: 0.14 };
export const SIDESTEP_PATTERN: readonly number[] = [1, 1, -1, 1, 1];
/** Drop: a shadow, a fall, three lower bounces, a rest, and it bounds away. */
export const DROP = {
  warn: 0.9,
  gravity: 2600,
  maxFall: 1500,
  keep: 0.5,
  bounces: 3,
  drift: 0.09,
  rest: 0.7,
  awayHop: 0.4,
  awaySpeed: 0.45,
};
/** Dart: zips to a spot, hovers, zips on; a few stops, then away. */
export const DART = { warn: 0.6, zip: 0.4, hover: 0.7, stops: 4 };
/** Boomerang: out along the top of an arc and back along the bottom. */
export const BOOMERANG = { warn: 0.7, dur: 4.4, drop: 0.2, inset: 70 };
/** Figure of eight: in from the side, loops round the middle, out the far side. */
/** It joins the eight at its near end and leaves from its far end, so `loops` ends in a half. */
export const FIGURE8 = {
  warn: 0.7,
  enter: 0.9,
  period: 3.4,
  loops: 1.5,
  exit: 0.9,
  wide: 0.34,
  tall: 0.22,
};
/** Parade: a slow crossing along a gentle wave, every one on the same track. */
/** Six seconds a crossing (it was nine): the parade's wave is cut at 8 s, and upright the last balloon must still be seen. */
export const PARADE = { cross: 6, wave: 0.09, cycles: 1.25 };

/** The longest a piece is out, start to gone, s (the wave waits this long before washing it away). */
export const STAY_S = {
  zoom: 7.8,
  loom: 7.4,
  swing: 9.2,
  hop: 9.2,
  sidestep: 10,
  drop: 6.5,
  dart: 6.6,
  boomerang: 5.6,
  figure8: 7.8,
  parade: 13,
} as const;
