/** Every number of the depth cue (docs/GARDEN_DEPTHCUE_2026-12-29.md): the landing mark on the lawn and the bomb ghost where the arc ends. */

/** The kill switch: false and the old puddle ring and the aerial reticle are back. `?depthcue=0` does the same in a test build. */
export const DEPTHCUE_ON = true;
export const DEPTHCUE_PARAM = 'depthcue';

export const CUE = {
  keys: {
    calm: 'dc_mark',
    hot: 'dc_mark_hot',
    ready: 'dc_mark_ready',
    inner: 'dc_inner',
    glow: 'dc_glow',
  },
  /** The mark's half width at the play line (never less than the splash's), at scale 1, and the squash of the lawn's perspective. */
  minPx: 92,
  flat: 0.4,
  /** The baked half width, px, and the line widths. */
  bakePx: 80,
  rimPx: 13,
  inkPx: 5,
  /** The inner ring, as a share of the mark: wide at a light pull, closing to `innerReady` at a full one. */
  innerLight: 0.86,
  innerReady: 0.5,
  /** The mark's size at the back of the lawn, as a share of its size at the play line (the lawn's perspective, stronger than the bomb's own). */
  farShare: 0.6,
  /** The breath of the mark and of the ready ring: share of size, and cycle ms. */
  breath: 0.035,
  breathMs: 900,
  readyBeat: 0.09,
  readyMs: 340,
  /** Showing and fading, ms. A fading mark also swells by this share. */
  fadeInMs: 90,
  fadeOutMs: 170,
  fadeSwell: 0.2,
  /** Opacity of the mark and its glow, and of the bomb ghost where the arc ends. */
  alpha: 0.96,
  glowAlpha: { calm: 0.0, hot: 0.55, ready: 0.7 },
  ghostAlpha: 0.78,
  /** Over the painting, the 3D stage and its leaf cover (8.9), under every creature and bomb: the mark is never hidden behind a bush. */
  depth: 9.5,
} as const;
