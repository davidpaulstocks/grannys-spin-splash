/** The dust sheet and the egg (strategy F2, M1). */

export const SHEET = {
  /** Live-play ms: the foot comes out, and the sheet comes off. */
  footAtMs: 20000,
  footMs: 1400,
  unveilAtMs: 36000,
  silhouettes: 3,
  silhouetteMs: 330,
  breathPerS: 0.45,
  breathAmount: 0.025,
  /** A shot closer than this nudges the sheet toward it, up to this many px. */
  nearPx: 260,
  nudgePx: 14,
  hitRadius: 70,
  billow: 0.18,
  sizePx: 150,
  /** The hit stops the sheet's shiver this fast, per second. */
  settlePerS: 8,
} as const;

/** The stage props draw above the blaster's rig (depth 40), so nothing a player must hit hides under it. */
export const PROP_DEPTH = 42;

export const EGG = {
  hitRadius: 70,
  sizePx: 110,
  wobbleMs: 700,
  wobbleDeg: 14,
} as const;

/** Slots along the bottom of the stage, px from each edge, for the props that stand beside the fuses. */
export const PROP_SLOT_PX = { sheetFromRight: 310, eggFromLeft: 340 } as const;

/** Upright: the props stand this far from each edge and this far above the fuses. */
export const PROP_PORTRAIT_INSET_PX = 150;
export const PROP_PORTRAIT_RISE_PX = 190;
