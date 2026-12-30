/** The speed streak's length rule (pure, unit-tested). */

import { STREAK } from '../stage/shot.data';

/** How long a streak is, in radii, for a shot that moved `speed` radii this frame (0: none). Pure. */
export function streakLength(speed: number, low: boolean): number {
  if (!Number.isFinite(speed) || speed < STREAK.minSpeed) return 0;
  return Math.min(low ? STREAK.lowMaxLen : STREAK.maxLen, speed * STREAK.gain);
}
