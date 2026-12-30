/**
 * Whether the game draws its light version: where the session's feel is not `full` (`feelTier.ts`: a
 * phone measured slow, or one the frame-time watch has tripped), for the rest of the session. The
 * Carnival's effects read `lightFx()` where they used to read `LOW_POWER` alone.
 */

import { feelTier } from './feelTier';

export { lightTripped, tripLightFx } from './feelTier';

/** True when non-essential effects (extra droplets, rings, sparkles, shakes, set-piece extras) are left out. */
export function lightFx(): boolean {
  return feelTier() !== 'full';
}
