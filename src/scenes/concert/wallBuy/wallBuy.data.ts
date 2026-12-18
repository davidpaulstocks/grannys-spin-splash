/** Looks and sizes of mouse-mode buying on the wall (the corner buttons are for a finger). */

/** Above the rig (40) and the ghost (10), under the buy bar's own depth (230). */
export const RIG_GLOW_DEPTH = 39;
export const RIG_TARGET_DEPTH = 45;
export const BUBBLE_DEPTH = 46;
export const READOUT_DEPTH = 44;

/** The quiet readout row: slot size limits, gap, picture share of a slot, bar height, how faint a short slot is. */
export const SLOT_MIN = 44;
export const SLOT_MAX = 84;
export const SLOT_GAP = 10;
export const SLOT_PICTURE_SHARE = 0.62;
export const SLOT_BAR_HEIGHT = 8;
export const SLOT_SHORT_ALPHA = 0.7;
export const SLOT_RADIUS = 16;
export const SLOT_OUTLINE = 3;

/** The floating helper bubble: radius, the clear gap kept from the ghost seat's hit area, hover size, press size. */
export const BUBBLE_RADIUS = 56;
export const BUBBLE_GAP = 10;
export const HOVER_SCALE = 1.12;
export const PRESS_SCALE = 0.94;
export const BUBBLE_BOUNCE = 1.08;
export const BOUNCE_MS = 420;
export const HOVER_MS = 140;
/** The bubble keeps this far below the HUD's top band, px. */
export const TOP_KEEP = 150;

/** The blaster tag over the rig: its height, the coin's radius and the glow's span as a share of the rig's width. */
export const TAG_HEIGHT = 46;
export const TAG_RADIUS = 23;
export const TAG_COIN_RADIUS = 13;
export const TAG_GAP = 8;
export const GLOW_SPAN = 1.5;
export const GLOW_ALPHA = 0.75;
export const GLOW_BOUNCE = 1.1;

/** The ghost seat as a button: the hovering lift, the pulse when affordable, the price pill. */
export const GHOST_HOVER_SCALE = 1.12;
export const GHOST_PULSE_SCALE = 1.08;
export const GHOST_PULSE_MS = 700;
/** The glow behind an affordable ghost breathes between these opacities (a share of its full), over the same time. */
export const GHOST_GLOW_LOW = 0.45;
export const GHOST_ZONE_SHARE = 1.1;
export const PILL_PAD_X = 22;
export const PILL_PAD_Y = 6;
export const PILL_STEP = 8;
