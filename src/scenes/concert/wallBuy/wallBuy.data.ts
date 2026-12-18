/** Looks and sizes of buying on the wall (the only place to buy, for a mouse and a finger alike). */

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

export const HOVER_MS = 140;

/** The small coin on the pills, radius. */
export const TAG_COIN_RADIUS = 13;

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
