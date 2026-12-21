/** Numbers only guide/ uses (lane 6). The shared guidance constants (`NEXT_PULSE`, `HINT_AFTER_MS`, ...) stay in `restore.data.ts`. */

/** The glow ring: px outside the thing it marks, line width, alpha at rest, and the baked ring's radius. */
export const GLOW = {
  padPx: 14,
  linePx: 7,
  edgePx: 2,
  alpha: 0.8,
  bakeR: 96,
  fadeMs: 350,
} as const;
/** The bandleader's glow (an ellipse round the open cage): how far past the cage's half-size it stands. */
export const LEADER_GLOW_GROW = 1.12;

/** The painted glove: its height as a share of its design height, its alpha while scrubbing and while resting, and its fade, ms. */
export const HAND = { heightScale: 1, scrubAlpha: 0.95, restAlpha: 0.7, fadeMs: 250 } as const;
/** Scrubs in one loop of the hand. */
export const HAND_SCRUBS = 3;
/** How far the glove travels each way, as a share of the target's radius. */
export const HAND_SWING = 0.55;
/** The glove's fingertip rests this share of the target's radius below the target's centre. */
export const HAND_DROP = 0.1;

/** The mouse picture (desktop): body size, the lit button's share of the body's width, outline, and the corner from the screen edges (across, up), px. */
export const MOUSE = {
  width: 64,
  height: 96,
  outlinePx: 4,
  buttonShare: 0.5,
  buttonHeightShare: 0.42,
  edgeXPx: 180,
  edgeYPx: 110,
  alpha: 0.95,
  fadeMs: 300,
  pulseMs: 700,
} as const;
/** The quiet between two showings of the mouse picture, ms. */
export const CLICK_HINT_GAP_MS = 6000;

/** The call holds a calm slot this long (the pulse's two swells and the ripple), ms. */
export const CALL_GRANT_MS = 1300;
/** Before any pointer move the glove glides from the bottom centre, this far above the screen's bottom edge, px. */
export const FALLBACK_HAND_RISE_PX = 150;
