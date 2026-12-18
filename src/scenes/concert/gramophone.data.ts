/** The Concert's rewarded placements: the golden gramophone and the "next one now" chip. */

/** The gramophone's first visit, in ms of play, and the gap from one visit's start to the next. */
export const GRAMOPHONE_FIRST_MS = 120_000;
export const GRAMOPHONE_EVERY_MS = 150_000;
/** How long it floats across the top, ms. */
export const GRAMOPHONE_FLOAT_MS = 10_000;
/** How long the doubling lasts after a video, ms, and its multiplier. */
export const DOUBLE_COINS_MS = 60_000;
export const DOUBLE_COINS_FACTOR = 2;
/** How long the offer card waits for an answer before it puts itself away, ms. */
export const CARD_WAIT_MS = 15_000;
/** The extra coins from doubling are banked in lumps this often, ms (each lump is a save). */
export const DOUBLE_PAY_EVERY_MS = 250;
/** The "next one now" chip: after one video the offer rests this long, ms (session play), and needs this share of the price held. */
export const AD_ITEM_COOLDOWN_MS = 180_000;
export const CHIP_MIN_SHARE = 0.5;

/** Look and feel. */
export const GRAMOPHONE_DEPTH = 235;
export const GRAMOPHONE_SIZE = 120;
export const GRAMOPHONE_TAP_RADIUS = 100;
export const GRAMOPHONE_BOB_PX = 14;
export const GRAMOPHONE_BOB_MS = 1400;
/** How far below the bank number it floats. */
export const GRAMOPHONE_BELOW_BANK = 120;
export const CARD_WIDTH = 520;
export const CARD_HEIGHT = 330;
export const CARD_BUTTON_WIDTH = 220;
export const CARD_RADIUS = 28;
export const RING_PULSE_MS = 700;
export const RING_PAD = 22;
export const CHIP_ICON_RADIUS = 30;
export const CHIP_PICTURE_BOX = 40;
