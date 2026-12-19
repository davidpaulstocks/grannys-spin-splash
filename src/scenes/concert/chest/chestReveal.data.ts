/**
 * Every number of the chest's blaster reveal (`ChestReveal.ts`). Times are ms from its first frame,
 * sizes logical px. The whole moment is a slam, under 2.2 s, and closes by itself.
 */

/** The picture swells out of the chest to the middle of the screen in this long. */
export const CHEST_REVEAL_IN_MS = 380;
/** The name and the rarity tag land this long after the first frame. */
export const CHEST_REVEAL_NAME_AT_MS = 260;
/** POWER counts up from this moment, for this long. */
export const CHEST_REVEAL_POWER_AT_MS = 480;
export const CHEST_REVEAL_POWER_MS = 700;
/** It closes by itself this long after the POWER number has finished counting. */
export const CHEST_REVEAL_CLOSE_AFTER_MS = 800;
/** A press this soon after the first frame is the press that opened the chest, and is ignored. */
export const CHEST_REVEAL_IGNORE_PRESS_MS = 180;

/** The soft dim over what is behind it (the map and the chest stay visible). */
export const CHEST_REVEAL_DIM_ALPHA = 0.5;
export const CHEST_REVEAL_DEPTH = 1000;
/** The white flash on the first frame. */
export const CHEST_REVEAL_FLASH = { alpha: 0.8, ms: 160 } as const;
export const CHEST_REVEAL_SHAKE = { ms: 180, power: 0.008 } as const;
/** The picture's box, the glow behind it (a multiple of the box), where the middle is (a share of the view's height). */
export const CHEST_REVEAL_PICTURE = { width: 460, height: 260 } as const;
export const CHEST_REVEAL_GLOW_SCALE = 1.7;
export const CHEST_REVEAL_Y_SHARE = 0.4;
export const CHEST_REVEAL_NAME_DY = 160;
export const CHEST_REVEAL_TAG_DY = 208;
export const CHEST_REVEAL_POWER_DY = 258;
export const CHEST_REVEAL_NAME_MAX_WIDTH = 640;
/** The skip button's height and minimum width (the `lg` button), the tap target at least this tall on screen. */
export const CHEST_REVEAL_SKIP = { height: 84, minWidth: 200 } as const;
