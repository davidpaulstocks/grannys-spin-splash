/** The buy bar's and the ghost seat's looks and timings. */

/** Above the counter (220) so a pour and the buttons read over the readout. */
export const BAR_DEPTH = 230;
/**
 * The ghost seat stands above the backdrop and its foreground grass (painted into it, -100) and
 * the musicians (0), under the water jet (20), the cage (19 to 21) and the barrel rig (40), so
 * nothing painted hides it and it never covers the rig.
 */
export const GHOST_DEPTH = 10;
/** The bar's state is read this often, ms (it reads the save, so not every frame). */
export const BAR_REFRESH_MS = 120;
/** A button that can be afforded bounces: its size swings this much over this long, ms. */
export const BOUNCE_SCALE = 1.07;
export const BOUNCE_MS = 380;
/** A button not yet affordable shows at this opacity. */
export const SHORT_ALPHA = 0.6;
/** Inside a button: the picture's box, the fill bar's height, the corner radius, the outline. */
export const PICTURE_BOX = 46;
export const FILL_BAR_HEIGHT = 10;
export const FILL_BAR_INSET = 30;
export const PLATE_RADIUS = 22;
export const PLATE_OUTLINE = 4;
export const PLATE_LIP = 6;
export const COIN_RADIUS = 14;
/** A button pops in over this long, ms, when it is first disclosed. */
export const POP_IN_MS = 360;
/** The ghost seat: ring thickness, dash count, picture opacity, arc steps, price text gap. */
export const GHOST_RING_PX = 7;
export const GHOST_DASHES = 20;
export const GHOST_DASH_SHARE = 0.6;
export const GHOST_ALPHA = 0.8;
/** A pale disc behind the picture and the ring lifts it off the grass: its opacity and its outline. */
export const GHOST_BACKING_ALPHA = 0.7;
export const GHOST_BACKING_OUTLINE = 5;
export const GHOST_ARC_STEPS = 36;
export const GHOST_ARC_PX = 8;
export const GHOST_MOVE_MS = 320;
export const GHOST_PICTURE_SHARE = 1.6;
export const GHOST_PRICE_GAP = 10;
/** A ghost seat's tap zone is never smaller than this radius (a 200 px finger target, about 2 cm on a phone). */
export const GHOST_MIN_ZONE_RADIUS = 100;
/** The blaster's slam reveal is closed by itself; the game under it keeps playing. */
export const PRESS_SCALE = 0.94;

/** A purchase: the button pops this much over this long (ms) and then ignores taps for the lock time (ms), so a second tap never buys twice. */
export const PURCHASE_POP_SCALE = 1.18;
export const PURCHASE_POP_MS = 110;
export const PURCHASE_LOCK_MS = 450;
