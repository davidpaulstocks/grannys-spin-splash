/** The fast shot in flight, as something a bomb can hit (the blaster's host adds it to what the water can reach). */

import type { Hittable } from '../controls/fire.types';

/** The fast shot's hittable id (clear of the other fixtures' ids). */
export const FAST_SHOT_ID = -8650;

let live: Hittable | null = null;

/** The fast shot now flying (null when none). */
export function setFastShot(h: Hittable | null): void {
  live = h;
}

/** `base` with the fast shot in flight, if any. */
export function withBigShots(base: Hittable[]): Hittable[] {
  return live ? [...base, live] : base;
}
