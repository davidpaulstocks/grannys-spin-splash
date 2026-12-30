/** The hit-freeze gate with this device's power (`hitFreezeRules.ts` holds the rules): what the hit path calls. */

import { lowFeel } from '../../../systems/feelTier';
import { bandSlowMoMul } from '../bandpower/perkState';
import { inHit } from '../hitfeel/hitState';
import { perkCue } from '../encore/perkCue';
import { SLOWMO_MS } from '../power.data';
import { askHitFreezeOn, type FreezeClock } from './hitFreezeRules';

export { placeOf, slowMoAllowed, withShot } from './hitFreezeRules';

/** A big hit asks to hold the world for `ms` at `nowMs` (the scene's clock); never granted where the feel is light. */
export function askHitFreeze(s: FreezeClock, ms: number, nowMs: number): void {
  // The struck body holds itself, and the world and the other bombs run on (`hitfeel/`).
  if (inHit()) return;
  askHitFreezeOn(s, ms, nowMs, lowFeel());
}

/** The slow-mo after a PERFECT, ms (the band's strings make it longer: `bandpower/`). */
export function perfectSlowMs(x?: number, y?: number): number {
  if (bandSlowMoMul() > 1) perkCue('strings', x, y);
  return SLOWMO_MS * bandSlowMoMul();
}
