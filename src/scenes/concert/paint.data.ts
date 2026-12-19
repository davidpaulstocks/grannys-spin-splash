/** Sizes and places of the paint droplet, a water target (a hit or a press cycles to the next owned paint). */

export const POT_SIZE = 96;
/** The pot stands this far in from the screen's left edge and up from its bottom. */
export const POT_INSET = 16;
export const POT_LIFT_UPRIGHT = 460;
export const POT_LIFT_SIDEWAYS = 190;
export const PICKER_DEPTH = 60;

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

/** One landed shot or press is enough: the droplet is a target, not a charge (a `PortCharge`). */
export const PAINT_CHARGE = { buyMs: 1, particleMs: 1, tapMs: 1 } as const;
/** The target's radius for the aim, shots and presses, px: with the port's reach pad it is a hit area well over 96 px across. */
export const PAINT_TARGET_RADIUS = 56;
/** No two cycles closer than this, ms. */
export const PAINT_CYCLE_GAP_MS = 350;
/** The droplet bobs gently so it reads as a target: height px and period ms; the squeeze on a hit. */
export const PAINT_BOB_PX = 6;
export const PAINT_BOB_MS = 1600;
export const PAINT_HIT_SCALE = 1.3;
export const PAINT_HIT_MS = 180;
/** The splash of a hit: small droplets thrown out (fewer on a phone), their reach px, life ms, and the ripple ring. */
export const PAINT_SPLASH = {
  drops: 7,
  lowPowerDrops: 4,
  reach: 70,
  dropMs: 420,
  dropShare: 0.35,
  rippleGrow: 2.2,
  rippleMs: 380,
  rippleWidth: 4,
} as const;
