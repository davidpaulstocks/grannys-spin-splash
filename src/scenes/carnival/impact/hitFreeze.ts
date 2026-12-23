/** The hit-freeze gate with this device's power (`hitFreezeRules.ts` holds the rules): what the hit path calls. */

import { LOW_POWER } from '../../../config';
import { askHitFreezeOn, type FreezeClock } from './hitFreezeRules';

export { placeOf, slowMoAllowed, withShot } from './hitFreezeRules';

/** A big hit asks to hold the world for `ms` at `nowMs` (the scene's clock); never granted on a phone. */
export function askHitFreeze(s: FreezeClock, ms: number, nowMs: number): void {
  askHitFreezeOn(s, ms, nowMs, LOW_POWER);
}
