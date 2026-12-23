/** The sling's strain sound: creaks rise as the band is drawn, and a chime marks the full pull. */

import { playSlingCreak, playSlingReady } from '../../../audio/SFX';
import { creakIndex, isReady } from '../rig/slingFeelRules';

/** The creak index that stands for the full pull's chime. */
const READY_STEP = 99;

/** Plays what a pull of `power` calls for after the creak `last`, and returns the creak to remember. */
export function strainSound(power: number, last: number): number {
  const step = isReady(power) ? READY_STEP : creakIndex(power);
  if (step > last) {
    if (step === READY_STEP) playSlingReady();
    else playSlingCreak(step);
  }
  // A pull let out by two steps or more creaks again on the way back.
  return step > last || step < last - 1 ? step : last;
}
