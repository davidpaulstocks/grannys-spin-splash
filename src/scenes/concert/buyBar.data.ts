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
/** A button that can be afforded invites a press: every READY_GAP_MS it bounces once (this size, this quick, ms) while a gold glow flares behind it. */
export const BOUNCE_SCALE = 1.1;
export const BOUNCE_MS = 220;
export const READY_GAP_MS = 1800;
export const READY_GLOW_ALPHA = 0.9;
/** A button not yet affordable is greyed: its face and picture take this tint, and it shows at this opacity (the fill bar stays vivid). */
export const SHORT_TINT = 0x9a9db0;
export const SHORT_ALPHA = 0.88;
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
/**
 * The ghost seat reads as an empty chair, not a target: a faded picture of the instrument inside a
 * soft translucent disc with a dashed cream rim and a bold plus badge. Rim thickness, dash count
 * and share, picture and disc opacity, the badge's size as a share of the radius, and how far out
 * (as a share of the radius) it sits.
 */
export const GHOST_RING_PX = 6;
export const GHOST_DASHES = 14;
export const GHOST_DASH_SHARE = 0.55;
export const GHOST_ALPHA = 0.5;
export const GHOST_FILL_ALPHA = 0.32;
export const GHOST_RIM_ALPHA = 0.95;
export const GHOST_PLUS_SHARE = 0.34;
export const GHOST_PLUS_REACH = 0.8;
/** The whole ghost, faded while the seat cannot be bought, and the glow behind it when it can (a share of the radius). */
export const GHOST_UNREADY_ALPHA = 0.62;
export const GHOST_GLOW_SPAN = 1.55;
export const GHOST_GLOW_ALPHA = 1;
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

/** The next ghost seat stands at least this share of a wall cell away from where the last one stood. */
export const GHOST_MIN_MOVE_SHARE = 0.8;
/** After a seat is bought the next ghost seat stays hidden this long, ms, then fades in elsewhere. */
export const GHOST_REAPPEAR_MS = 1500;
export const GHOST_FADE_IN_MS = 350;
