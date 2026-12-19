/** Every number of the one-thumb tutorial (touch/ThumbTutorial.ts): press, move up/left/down/right, lift. Icon only. */

/** One round of the tutorial, ms per beat: rest, press, each of the four directions, lift. */
export const TUT_BEATS_FULL = { rest: 500, press: 800, dir: 650, reach: 1100, lift: 800 } as const;
/** The shorter replay. */
export const TUT_BEATS_SHORT = { rest: 150, press: 450, dir: 420, reach: 700, lift: 500 } as const;
/** In the reach beat the crosshair travels onto the objective over this share of it, then rests there with a press ripple. */
export const TUT_REACH_TRAVEL_SHARE = 0.6;
/** The hand follows the crosshair at this share of its distance, up to a cap (px), as the real drag does. */
export const TUT_REACH_HAND_SHARE = 0.5;
export const TUT_REACH_HAND_MAX = 150;
/** The hand is on the gun this long into the press beat before the jet starts, ms (of the full beat; scaled for the short one). */
export const TUT_PRESS_DOWN_MS = 250;
/** A pause between rounds of the looping first tutorial, ms. */
export const TUT_LOOP_GAP_MS = 900;

/** A drag this long (px from where the thumb went down) counts as having moved the gun. */
export const TUT_DRAG_PX = 120;
/** The player has learned it after this many such drags (and one press). */
export const TUT_DRAGS_TO_LEARN = 2;
/** A thumb still for this long brings the short replay back, ms. */
export const TUT_IDLE_MS = 8000;
/** A player who has not dragged by this long after the scene opened gets the short replay, once the finger is up for TUT_LIFTED_MS. */
export const TUT_NO_DRAG_MS = 6000;
export const TUT_LIFTED_MS = 2500;
/** The most replays in a session. */
export const TUT_MAX_REPLAYS = 3;
/** The grab zone is the lower share of the screen (a touch there counts as on the gun). */
export const TUT_ZONE_SHARE = 0.45;

/** The arrows around the gun: distance from the grip, size, and the persistent little cross under it. */
export const TUT_ARROW = { radius: 104, size: 62, stroke: 6 } as const;
export const TUT_CROSS = { drop: 128, scale: 0.42, alpha: 0.4 } as const;
/** How far the demo's crosshair travels in each direction, px, and how far the hand moves per px of that. */
export const TUT_AIM_TRAVEL = 120;
export const TUT_HAND_TRAVEL = 70;
/** The ring on the gun. */
export const TUT_RING = { radius: 80, stroke: 8, pulseMs: 700, alpha: 0.95 } as const;
export const TUT_HAND_SCALE = 1.7;
export const TUT_DEPTH = 243;

/** Arrow alphas: in the tutorial (unlit), before it is learned, after it is learned during the first minute, and after. */
export const TUT_ALPHA = { demo: 0.8, unlearned: 0.5, learned: 0.25, later: 0 } as const;
/** The first minute, ms: the cross and the strong flash last this long. */
export const TUT_FIRST_MINUTE_MS = 60000;
/** The flash peak in the first minute and after it. */
export const TUT_FLASH_PEAK = 1;
export const TUT_FLASH_PEAK_LATER = 0.35;
/** The flash fades in about this long, ms, and pops the arrow this much larger at full. */
export const TUT_FLASH_FADE_MS = 150;
export const TUT_FLASH_POP = 0.3;
/** A drag at this speed (px per ms) lights an arrow fully; slower is proportionally dimmer; below TUT_FLASH_MIN is nothing. */
export const TUT_FLASH_FULL_SPEED = 0.8;
export const TUT_FLASH_MIN_SPEED = 0.05;
/** How quickly the measured speed follows the thumb, ms. */
export const TUT_SPEED_SMOOTH_MS = 60;
