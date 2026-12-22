/**
 * The three looks of a character (owner: a hit must visibly transform it): dormant, activated
 * (first hit: it wakes with a pop and a glow) and showpiece (fully drenched: gold halo, bigger,
 * dancing, a crown of confetti). Recipes are data; painted per-state pictures can be named in a
 * target's optional `states` array (three texture keys) with no code change.
 */

export type TState = 'dormant' | 'activated' | 'showpiece';

export interface StateRecipe {
  /** Body scale multiplier. */
  readonly scale: number;
  /** Sway (radians) and its speed. */
  readonly sway: number;
  readonly swaySpeed: number;
  /** Halo behind it: alpha, colour, and how fast its rays turn (rad/s). */
  readonly haloAlpha: number;
  readonly haloColour: number;
  readonly haloSpin: number;
  /** Tint over the picture (0xffffff: none). */
  readonly tint: number;
  /** Scale pulse amount and speed. */
  readonly pulse: number;
  readonly pulseSpeed: number;
  /** A crown of confetti is thrown from the top. */
  readonly crown: boolean;
}

export const STATE_RECIPES: Readonly<Record<TState, StateRecipe>> = {
  dormant: {
    scale: 1,
    sway: 0.04,
    swaySpeed: 2.2,
    haloAlpha: 0,
    haloColour: 0xffffff,
    haloSpin: 0,
    tint: 0xc4c4d2,
    pulse: 0.02,
    pulseSpeed: 3,
    crown: false,
  },
  activated: {
    scale: 1.1,
    sway: 0.11,
    swaySpeed: 6,
    haloAlpha: 0.45,
    haloColour: 0x4db3e5,
    haloSpin: 1.2,
    tint: 0xffffff,
    pulse: 0.06,
    pulseSpeed: 8,
    crown: false,
  },
  showpiece: {
    scale: 1.3,
    sway: 0.17,
    swaySpeed: 9,
    haloAlpha: 0.95,
    haloColour: 0xffc93c,
    haloSpin: 2.4,
    tint: 0xffffff,
    pulse: 0.1,
    pulseSpeed: 11,
    crown: true,
  },
};

/** The eyes-wide pop when a state changes: extra scale and how long it takes to settle, ms. */
export const POP_EXTRA = 0.38;
export const POP_MS = 320;
/** Seconds between confetti thrown from a showpiece's crown. */
export const CROWN_EVERY_S = 0.16;
/** Halo size as a multiple of the body size. */
export const HALO_SIZE = 1.5;
