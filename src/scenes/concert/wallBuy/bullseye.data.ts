/**
 * The empty chair as an archery target (owner, 2026-12-19: "make the empty chair more of an obvious
 * target... varying reward toasts based on how centrally it's hit"). Every number the target's look
 * and its reward read.
 */

/** Ring edges from the outside in, as shares of the target's radius: cream, ink, blue, orange, then the gold bullseye. */
export const TARGET_EDGES = [1, 0.8, 0.6, 0.4, 0.18] as const;
/** A hit this close (share of the radius) is a BULLSEYE; this close, GREAT; anything else that buys it, GOOD. */
export const ZONE_BULLSEYE = 0.18;
export const ZONE_GREAT = 0.6;
/** The share of the seat's price paid back for each zone. */
export const ZONE_SHARE = { bullseye: 0.6, great: 0.4, good: 0.2 } as const;
/** The mean share the economy simulation would see if every zone came up as often as the player's aim lands (not in the sim's income). */
export const MEAN_ZONE_SHARE = 0.25;
/** Bonus coins in one place can never pass this many seats' worth of price. */
export const PLACE_CAP_SEATS = 3;
/** The sound's combo level for each zone (the orchestra climbs the chord). */
export const ZONE_LEVEL = { good: 1, great: 3, bullseye: 5 } as const;

/** How the target is drawn. */
export const TARGET_LOOK = {
  outline: 3,
  ringOutline: 2,
  /** The chair silhouette's alpha over the rings. */
  chairAlpha: 0.2,
  /** The stand's shadow: width and height as shares of the radius, how far below the centre, and its alpha. */
  shadowW: 1.5,
  shadowH: 0.3,
  shadowDrop: 1.02,
  shadowAlpha: 0.28,
  /** The price arc rides this far outside the rim. */
  arcGap: 4,
  /** Padding (px) around every baked picture. */
  pad: 4,
} as const;

/** The ready look: rings pulse outward, a sparkle turns on the bullseye. */
export const TARGET_PULSE = {
  ringMs: 1300,
  ringGrow: 1.55,
  ringAlpha: 0.7,
  ringStagger: 650,
  ringPx: 5,
  sparkShare: 0.34,
  sparkMs: 700,
  sparkScale: 1.35,
} as const;

/** The toast and the transform. */
export const BULLSEYE_FX = {
  depth: 60,
  toastRisePx: 130,
  toastHoldMs: 600,
  toastFadeMs: 450,
  toastIconGap: 8,
  iconRadius: 20,
  flashMs: 380,
  flashGrow: 1.7,
  /** The target's rings spin outward and fade. */
  spinMs: 480,
  spinDeg: 110,
  spinGrow: 1.55,
  /** The instrument grows in from the centre, holds, fades. */
  pictureShare: 1.5,
  pictureInMs: 380,
  pictureHoldMs: 420,
  pictureOutMs: 220,
  lightMs: 520,
  lightGrow: 2.2,
  lightPx: 8,
  burstTiers: 'bullseye',
} as const;
