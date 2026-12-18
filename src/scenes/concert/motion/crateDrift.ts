/**
 * The blaster crate is a fairground prize: it drifts in a slow figure-8 about the spot the layout
 * found for it (pure, unit-tested). It never leaves the free room that spot has, so it cannot
 * overlap an instrument, the ghost seat or the corners the thumbs use.
 */

import {
  CRATE_DRIFT_MIN_ROOM_PX,
  CRATE_DRIFT_PERIOD_S,
  CRATE_DRIFT_ROOM_SHARE,
  CRATE_DRIFT_X_PX,
  CRATE_DRIFT_Y_PX,
} from './motion.data';

/** How far the figure-8 reaches either way (x then y) in a spot with `room` px to spare (zero when too little to be worth it). */
export function driftReach(room: number): { readonly ax: number; readonly ay: number } {
  if (!(room >= CRATE_DRIFT_MIN_ROOM_PX)) return { ax: 0, ay: 0 };
  const cap = room * CRATE_DRIFT_ROOM_SHARE;
  const scale = Math.min(1, cap / Math.hypot(CRATE_DRIFT_X_PX, CRATE_DRIFT_Y_PX));
  return { ax: CRATE_DRIFT_X_PX * scale, ay: CRATE_DRIFT_Y_PX * scale };
}

/** The crate's offset from its spot `seconds` into the drift. */
export function crateOffset(
  seconds: number,
  room: number,
): { readonly dx: number; readonly dy: number } {
  const { ax, ay } = driftReach(room);
  const a = (seconds / CRATE_DRIFT_PERIOD_S) * Math.PI * 2;
  return { dx: ax * Math.sin(a), dy: ay * Math.sin(2 * a) };
}

/** The farthest the crate ever strays from its spot, px. */
export function driftExtent(room: number): number {
  const { ax, ay } = driftReach(room);
  return Math.hypot(ax, ay);
}
