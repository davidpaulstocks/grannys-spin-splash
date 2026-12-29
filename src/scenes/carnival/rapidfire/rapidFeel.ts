/** The held button's and the automatic beat's gaps in rapid fire (pure). */

import { RAPID_FIRE } from './rapidfire.data';
import { rapidNow } from './rapidRules';

/** The automatic beat, ms: `was` or the quicker rapid one. */
export const rapidCadence = (was: number): number =>
  rapidNow() ? Math.min(was, RAPID_FIRE.autoGapMs) : was;

/** The held button's gap between throws, ms. */
export const rapidHold = (was: number): number =>
  rapidNow() ? Math.min(was, RAPID_FIRE.holdGapMs) : was;
