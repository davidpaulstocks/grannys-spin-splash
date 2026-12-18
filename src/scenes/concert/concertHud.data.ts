/** The Concert HUD's numbers: how much of the screen it takes and how big its parts are. */

/** The HUD lives in the top share of the screen's height (the buy bar has the bottom third). */
export const HUD_HEIGHT_SHARE = 0.12;
/** Upright, the top strip kept clear for a notch or the browser's bars (the same as the menus keep). */
export const HUD_TOP_CLEAR_UPRIGHT = 56;
/** Sideways, the gap above the row. */
export const HUD_TOP_GAP_SIDEWAYS = 8;
export const HUD_EDGE = 16;
export const HUD_GAP = 10;
/** The cage's tallest and shortest height, px. */
export const HUD_CAGE_MAX_H = 96;
export const HUD_CAGE_MIN_H = 48;
/** A padlock's height and the gap between padlocks. */
export const HUD_PADLOCK_H = 36;
export const HUD_PADLOCK_GAP = 6;
/** The prize strip: a chest icon and the number of bandleaders to free before the prize. */
export const HUD_CHEST_SIZE = 52;
export const HUD_PRIZE_WIDTH = 110;
/** The gap between the padlock row and the prize strip when they stack (upright). */
export const HUD_STACK_GAP = 4;
/** The bank number's row, as a share of the row's height from its top, and the rate under it. */
export const HUD_BANK_Y_SHARE = 0.3;
export const HUD_RATE_Y_SHARE = 0.74;
/** The Concert HUD's depth: over the wall and its coins, under messages. */
export const HUD_DEPTH = 225;

/** How the income rate is smoothed: the share of the old rate kept each second, and how often the text may change. */
export const RATE_KEEP_PER_SECOND = 0.35;
export const RATE_TEXT_EVERY_MS = 400;
/** A rate under this is shown as nothing (a still band earns nothing). */
export const RATE_HIDE_BELOW = 0.05;
/** How often the prize strip re-reads the save, ms. */
export const PRIZE_REFRESH_MS = 2000;

/**
 * Poki's mobile page puts a white pill over the game's top-left corner (about 130 x 95 CSS px). A
 * sideways screen keeps this box clear; an upright one scales it with the view's width and height
 * (the 720-wide upright view is about 1.74 logical px to a CSS px). The caged bandleader and
 * everything a finger must see stand outside it, and outside the pause button's corner.
 */
export const PILL_SIDEWAYS = { width: 150, height: 110 } as const;
export const PILL_UPRIGHT_WIDTH_SHARE = 0.36;
export const PILL_UPRIGHT_HEIGHT_SHARE = 0.125;
/** The caged bandleader's height (a third bigger than the first HUD cage, so the goal reads) and its gap below the pill. */
export const LEADER_CAGE_H = 125;
export const LEADER_CAGE_GAP = 8;
export const LEADER_CAGE_EDGE = 16;
/** The freed creature lands this many cage-widths to the right of the cage's middle, beside the broken cage. */
export const FRIEND_LAND_SHARE = 0.95;
