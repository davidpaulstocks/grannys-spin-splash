import type { PortCharge } from './wallBuy/GhostPort';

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
/** Behind the water jet (depth 20) and the splashes (21), so it is a target on the wall, not a layer over it. */
export const GRAMOPHONE_DEPTH = 19;
/** The offer bubble and the pop's burst sit over everything. */
export const BUBBLE_DEPTH = 240;
/** The pop's burst: coins thrown out, their reach (times the gramophone's size) and how long it takes, ms. */
export const POP_COINS = 8;
export const POP_REACH = 1.1;
export const POP_MS = 520;
export const POP_FLASH_GROW = 2.6;
/** A shot that reaches the gramophone pops it at once: one hit is enough. */
export const GRAMOPHONE_CHARGE: PortCharge = { buyMs: 1, particleMs: 1, tapMs: 1 };
/** The "2x" badge on its horn: its size share of the picture and its offset, px. */
export const BADGE_SHARE = 0.42;
export const BADGE_DX = 0.34;
export const BADGE_DY = 0.3;
export const GRAMOPHONE_SIZE = 120;
export const GRAMOPHONE_TAP_RADIUS = 60;
export const GRAMOPHONE_BOB_PX = 14;
export const GRAMOPHONE_BOB_MS = 1400;
/** The gap kept between the HUD band's bottom edge and the gramophone's top (its bob and halo come on top of it), px. */
export const GRAMOPHONE_BAND_GAP = 8;
/** The gramophone drifts across this middle share of the width, a picture-and-gap clear of the cage, pill and pause button. */
export const LANE_SHARE = 0.6;
export const LANE_KEEPOUT_GAP = 12;
/** The pause button's corner (its touch box and margin), px from the right edge. */
export const LANE_PAUSE_REACH = 160;
/** It fades in and out over this share of its float at each end of the lane. */
export const LANE_FADE_SHARE = 0.12;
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

/** No rewarded offer of any kind until this much play, ms: a new player is never asked in their first minutes (owner, 2026-12-18). */
export const FIRST_OFFER_AFTER_MS = 150_000;
