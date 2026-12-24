/**
 * Whether the game draws its light version: always on a touch device (`LOW_POWER`), and from the moment
 * a slow phone trips the frame-time watch (`frameDowngradeRules.ts`) for the rest of the session. The
 * Carnival's effects read `lightFx()` where they used to read `LOW_POWER` alone.
 */

import { LOW_POWER } from '../config';

let tripped = false;

/** True when non-essential effects (extra droplets, rings, sparkles, shakes, set-piece extras) are left out. */
export function lightFx(): boolean {
  return LOW_POWER || tripped;
}

/** True once the frame-time watch has switched the light mode on (not merely `LOW_POWER`). */
export function lightTripped(): boolean {
  return tripped;
}

/** Switches the light mode on for the session (the frame-time watch; a test). */
export function tripLightFx(on = true): void {
  tripped = on;
}
