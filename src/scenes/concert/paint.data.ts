/** Sizes and places of the paint pot and its swatches. */

export const POT_SIZE = 96;
export const SWATCH_SIZE = 96;
export const SWATCH_GAP = 8;
/** The pot stands this far in from the screen's left edge and up from its bottom. */
export const POT_INSET = 16;
export const POT_LIFT_UPRIGHT = 460;
export const POT_LIFT_SIDEWAYS = 190;
export const PICKER_DEPTH = 60;
export const PICKER_OUTLINE = 4;
export const PICKED_RING = 6;

/** A droplet's round part is this many px across for a pot or swatch of `POT_SIZE` (the whole drop, tip included, stands that tall). */
export const DROP_RADIUS = 36;
/** The paint moment: when it starts after the scene opens (the bus overlay is still clearing), and its parts, ms. */
export const MOMENT = {
  delayMs: 1700,
  swellMs: 520,
  holdMs: 650,
  flyMs: 520,
  burstMs: 760,
  drops: 10,
  lowPowerDrops: 5,
  burstReach: 190,
  bigScale: 1.9,
  nameGap: 18,
} as const;
