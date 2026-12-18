/** The Concert's rewarded placements: the golden gramophone and the "next one now" chip. */

/** How long it floats across the top once an event has called it, ms (a display length, not an ad pacer: no clock ever calls it). */
export const GRAMOPHONE_FLOAT_MS = 10_000;
/** How long the doubling lasts after a video, ms, and its multiplier. */
export const DOUBLE_COINS_MS = 60_000;
export const DOUBLE_COINS_FACTOR = 2;
/** How long the offer bubble waits for an answer before it puts itself away, ms. */
export const CARD_WAIT_MS = 6_000;
/** At most one rewarded-offer surface (gramophone, chip, guest Encore) per this much play, ms. */
export const REWARDED_COOLDOWN_MS = 240_000;
/** The extra coins from doubling are banked in lumps this often, ms (each lump is a save). */
export const DOUBLE_PAY_EVERY_MS = 250;
/** The "next one now" chip needs this share of the item's price held (it shows once per item, never on a clock). */
export const CHIP_MIN_SHARE = 0.5;

/** Look and feel. */
export const GRAMOPHONE_DEPTH = 235;
export const GRAMOPHONE_SIZE = 120;
export const GRAMOPHONE_TAP_RADIUS = 60;
export const GRAMOPHONE_BOB_PX = 14;
export const GRAMOPHONE_BOB_MS = 1400;
/** The gap kept between the HUD band's bottom edge and the gramophone's top (its bob and halo come on top of it), px. */
export const GRAMOPHONE_BAND_GAP = 8;
/** The small offer bubble beside the tapped gramophone (never a big card over the wall), px. */
export const CARD_WIDTH = 256;
export const CARD_HEIGHT = 84;
export const CARD_BUTTON_WIDTH = 112;
export const CARD_RADIUS = 24;
/** The gap between the two bubble buttons, the screen margin kept clear and the gap to the gramophone, px. */
export const BUBBLE_BUTTON_GAP = 10;
export const BUBBLE_MARGIN = 32;
export const BUBBLE_GAP = 8;
export const RING_PULSE_MS = 700;
export const RING_PAD = 22;
export const CHIP_ICON_RADIUS = 30;
export const CHIP_PICTURE_BOX = 40;
