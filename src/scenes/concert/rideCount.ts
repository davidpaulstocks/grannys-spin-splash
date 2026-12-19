/** The hand-overs taken in this session (the page's life), shared by the map ride and the live hand-over: the first never asks for a commercial break. */

let rides = 0;

/** True until the first hand-over of the session has opened. */
export function isFirstRide(): boolean {
  return rides === 0;
}

/** Counts a hand-over that has opened and returns its number (1 for the first). */
export function countRide(): number {
  rides += 1;
  return rides;
}
