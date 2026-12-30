/**
 * Every number of the mouse fix (docs/WP7_MOUSE_2026-12-30.md). The touch fix gave a finger a wider catch, a chase and a
 * landing snap; a mouse got none of it (the assessment's clicker hit 33 to 60%). These are the same ideas for a mouse, in
 * logical px (a mouse is exact, so no CSS-px scaling), and a mouse only: a finger is never changed.
 */

/** The kill switch: false (or `?mousefix=0` in a test build) and every mouse rule is as before. */
export const MOUSEFIX_ON = true;
export const MOUSEFIX_PARAM = 'mousefix';

export const MOUSEFIX = {
  /** A bomb aimed this near (px past a creature's body) follows that creature. */
  chasePadPx: 30,
  /** The chase's turn rate and stretch, as multiples of the plain one: half of the finger's (touchfix `homingTurnMul` 3, `homingStretchMul` 2.4). */
  homingTurnMul: 1.5,
  homingStretchMul: 1.2,
  /** A bomb that came down this near (px past the body) a creature it missed catches it. */
  catchPx: 12,
  /** Twice as near for the creature it chased (as for a finger). */
  catchChasedMul: 2,
  /** How many strong and faint highlight rings a cursor with nothing pressed shows: one on the creature under it, none on the others. */
  idleStrongMax: 1,
  idleFaintMax: 0,
  /** At a 16:9 view (wider than this ratio and not upright) the launcher is lifted this share of the view's height so it is not cut off. */
  frameLiftShare: 0.1,
  /** Only views at least this wide (ratio) get that lift: 16:9 and the squarer desktop windows. */
  frameMaxRatio: 2.1,
} as const;
