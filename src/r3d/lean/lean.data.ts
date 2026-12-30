/** Every number and switch of the lean 3D (docs/LEAN3D_2026-12-30.md): one canvas for the 2D and the 3D, the still scenery painted onto a plate now and then. */

import type { Tier } from '../quality/quality.data';

/** The kill switch: false, or `?lean3d=0` in a test link, and the three stacked canvases come back. (`?lean3d=1` puts any device on it, to be looked at.) */
export const LEAN3D_ON = true;

export const LEAN3D_PARAM = 'lean3d';

/** What the one canvas is asked for: opaque, no smoothing samples (a tile-based chip resolves four of each pixel otherwise), a depth for the bodies and a stencil for the game's masks. */
export const LEAN_CONTEXT = {
  alpha: false,
  antialias: false,
  depth: true,
  stencil: true,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: 'high-performance',
} as const;

/** The still scenery's own picture ("the plate"). */
export const PLATE = {
  /** While the camera is at rest it is painted again this often, ms (the wind, the clouds). */
  restMs: 120,
  /** Painted again at once when the play plane, where the bodies stand, has moved by this share of the view (a shake, a zoom): the ground may not slip under them. */
  planeShare: 0.0008,
  /** ... or when what is nearer or farther has slid by this much (the eye leaning with the aim: a pixel or two late is not seen), but not more often than `slideMs`. */
  depthShare: 0.003,
  slideMs: 60,
  /** On a slow device a painting is a frame's worth of work: never more often than every so many frames (at rest, sliding). */
  restFrames: 5,
  slideFrames: 3,
} as const;

/** The plate's size as a share of the canvas's, by tier: the scenery is soft paint, so a smaller painting of it, stretched, is hard to tell. */
export const PLATE_SCALE: Readonly<Record<Tier, number>> = {
  full: 1,
  mid: 0.75,
  reduced: 0.6,
  flat: 0.6,
};

/** The launcher blinks after a hit: under this much of itself it is simply not drawn (the one canvas has no see-through layer to fade). */
export const BLINK_FROM = 0.75;

/** The points the camera's movement is measured at, in the eye's own distances: to the side, before the play plane, and beyond it. */
export const PLATE_PROBE = { x: 0.2, near: 0.35, far: -0.8 } as const;
