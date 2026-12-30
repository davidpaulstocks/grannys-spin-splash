/** The first padlock of a first-ever player's first Garden pops at the wave-1 clear, not when the stage has been quiet for a while. */

import { first10Live } from '../first10/first10State';
import { FIRSTMIN } from './firstmin.data';
import { firstminOn } from './firstminRules';

/** How long an earned padlock waits for its turn, ms: `normal`, or a beat while the first-ever opening is live. */
export function firstLockWaitMs(normal: number): number {
  return firstminOn() && first10Live() ? Math.min(normal, FIRSTMIN.lockWaitMs) : normal;
}
