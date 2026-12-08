/**
 * Where Granny was on the map when it was last left, as shares of the map's size, for as long as
 * the page is open: so coming back from the Grannys or Blasters screens finds her where she was.
 * Shares, because the tall and the wide map are different shapes.
 */

import type { Point } from './mapRules';

let last: Point | null = null;

/** Remembers where she stood (shares of the map's width and height). */
export function rememberWalk(shares: Point): void {
  last = shares;
}

/** Where she stood last, or null. */
export function recallWalk(): Point | null {
  return last;
}

/** Forgets (tests; and after a show, when she is placed by what happened in it). */
export function forgetWalk(): void {
  last = null;
}
