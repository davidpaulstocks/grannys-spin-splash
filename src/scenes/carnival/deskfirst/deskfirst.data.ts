/**
 * THE MOUSE PLAYER'S FIRST THROW (playtest of build 31e: seven of ten desktop players left 6 to 13 s into the
 * first wave; an idle one saw a gold ring hop from creature to creature and no hand). On a first-ever player's
 * Garden with a mouse the hint hand clicks ONE creature, with a ring and a picture of the mouse button, and a
 * mimed drop flies to it, until the player throws; it comes back when they stop inside the first minute.
 * Every number is here; `DESKFIRST_ON = false` (or `?deskfirst=0` in a test link) is the old behaviour.
 */

export const DESKFIRST_ON = true;
export const DESKFIRST_PARAM = 'deskfirst';
export const DESKFIRST_PLACE = 'garden';

/**
 * Whether the launcher really throws for a player who has not thrown yet. OFF: the owner's rule of 2026-12-31 is
 * that every throw is the player's own (`noAutoThrow.test.ts`), so this waits for his word. `?deskassist=1`
 * in a test link tries it.
 */
export const ASSIST_SHOTS_ON = false;
export const ASSIST_PARAM = 'deskassist';

export const DESKFIRST = {
  /** The first hand: this long after play begins, ms. */
  firstMs: 500,
  /** No throw for this long brings it back, ms... */
  idleMs: 6000,
  /** ...inside this much play (before the first throw it never stops), ms. */
  windowMs: 60000,
  /** The free throws (when on): at these times of play with no throw of the player's own, ms. */
  assistAtMs: [3500, 8000, 12500] as readonly number[],
  /** A creature the hand may point at stands inside the screen by this much, px: sides, top, and above the launcher. */
  box: { side: 70, top: 110, bottom: 250 },
} as const;

/** One click of the hand, ms from the start of its loop, and its sizes, logical px. */
export const DESK_CLICK = {
  cycleMs: 1500,
  fadeInMs: 220,
  downAtMs: 450,
  upAtMs: 650,
  /** The mimed drop's flight from the launcher, and the ring's answer when it lands. */
  landAtMs: 950,
  answerMs: 350,
  /** How far the hand lifts off the creature between clicks. */
  liftPx: 26,
  ringPx: 70,
  ringSwell: 0.3,
  /** The mouse-button picture, from the creature's middle. */
  mouse: { x: 100, y: 48, scale: 1.4 },
} as const;
