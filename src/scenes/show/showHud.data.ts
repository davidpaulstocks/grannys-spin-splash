/** The show HUD's depths, pulses and sizes. */

export const DEPTH = 200;
/** A full-band bonus makes the filling star swell like this, then settle. */
export const BONUS_PULSE = { scale: 1.28, ms: 160 } as const;
/** The orange pulse in the last seconds: how bright it gets at the start of each second. */
export const LOW_PULSE_MAX_ALPHA = 1;
/** How orange the bar stays between pulses in the last seconds, and at the floor. */
export const URGENT_BASE_ALPHA = 0.7;
export const FLOOR_BASE_ALPHA = 0.3;
/** A bar waiting at the first show's floor pulses once a second on its own clock. */
export const FLOOR_PULSE_HZ = 1;
/** The bar's splash when it refills: how many drops fly, how high, and how long they take. */
export const SPLASH = { drops: 7, rise: 70, ms: 520, scale: 0.9 } as const;
/** The painted watering can's height at the bar's end, px; the water's colour as it pours out as money. */
export const CAN_HEIGHT = 52;
export const GOLD_WATER = 0xffd23c;
export const COIN_POP_SCALE = 1.1;
export const COIN_POP_MS = 110;
/** A new number may pop the text at most this often, ms. */
export const COIN_POP_EVERY_MS = 140;
