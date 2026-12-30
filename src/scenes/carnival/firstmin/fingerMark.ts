/** The landing mark under a finger: smaller and fainter than a mouse's (a big white ring at the bottom of a phone read as a bubble). */

import { fingerNow } from '../touchfix/touchState';
import { FIRSTMIN } from './firstmin.data';
import { firstminOn } from './firstminRules';

export function fingerMark(): { scale: number; alpha: number } {
  if (!firstminOn() || !fingerNow()) return { scale: 1, alpha: 1 };
  return { scale: FIRSTMIN.finger.markScale, alpha: FIRSTMIN.finger.markAlpha };
}
