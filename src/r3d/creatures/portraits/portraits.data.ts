/** Every number of the creatures' stills: one small picture a species, taken from its own 3D model, worn wherever the game needs a flat picture of a creature that has a model (the splat on the glass, a body over the cap, a golden copy). */

/** The kill switch: false, or `?portraits=0` where test links work, and the 2D painting stands in again. */
export const PORTRAITS_ON = true;
export const PORTRAITS_PARAM = 'portraits';

export const STILL = {
  /** Each pose's square, px: on a machine that draws the full feel, and on one that draws the light one. */
  cellPx: 352,
  cellLitePx: 224,
  /** The model's own box with room round it for its limbs in any pose. */
  room: 1.4,
  /** The Ink is drawn as if the body stood this large, logical px. */
  inkAt: 150,
  /** None is taken in the stage's first moments, nor within this many frames of the last. */
  afterMs: 1500,
  every: 15,
  /** Rows turned into a picture in one frame. */
  rowsAFrame: 40,
  /** A pixel this solid counts as the creature when its picture is cut close (0 to 255). */
  solidAt: 24,
} as const;

/** How it stands in its two poses: going about its day, and flat against the glass with its limbs out. */
export const STILL_POSE = {
  still: { yaw: 0.45, pitch: 0.05, swing: 0.5 },
  splat: { yaw: 0, pitch: -0.08, swing: 2 },
} as const;
