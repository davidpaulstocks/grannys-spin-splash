/** hose/'s own numbers (lane 2). The scene's shared ones are in `restore.data.ts`. */

/** After the flow stops (a mouse leaving, a finger's linger ending) a shot already in the air may still be counted this long, ms. */
export const LANDING_GRACE_MS = 40;
/** The most volleys one frame may fire to catch up after a slow frame (a volley is one shot per barrel). */
export const MAX_VOLLEYS_PER_FRAME = 3;
/** With no rig picture the water leaves from the bottom centre of the screen, this far above its bottom edge, px. */
export const FALLBACK_MUZZLE_RISE_PX = 150;

/** The soft ring a mouse steers by: outer radius, ring width and the radius of its centre dot, px (logical). */
export const RETICLE = {
  radius: 20,
  ringPx: 4,
  outlinePx: 2,
  dotPx: 3,
  alpha: 0.85,
  /** A press makes it swell by this much and settle back over `settleMs`. */
  pressScale: 1.5,
  settleMs: 220,
  textureKey: 'restore_reticle',
} as const;

/** The landing flourish: the splash is tinted with the blaster's own colour at the shown depth. */
export const WATER_PAN_SPAN_PX = 640;

/** The stand-in rig (a barrel and two gloved hands, baked) shown from the first frame until the painted one arrives: its texture key, its drawn size (px, at design height `heightPx`) and its colours are in `RigStandIn.ts`. */
export const STAND_IN_RIG = { key: 'restore_rig_stand_in', widthPx: 120, heightPx: 260 } as const;
