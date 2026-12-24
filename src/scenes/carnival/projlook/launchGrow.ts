/**
 * A painted projectile goes from the size it sat in the pouch or cup to its flight size in its first
 * moments: it grows from a small cup, and shrinks from a pouch that held it bigger than it flies (a
 * rapid launcher's drops fly at 0.62 of the pouch's), so it never jumps in size on release (pure,
 * unit-tested in `tests/unit/launchGrow.test.ts`; numbers in `LAUNCH_GROW`).
 */

import { LAUNCH_GROW } from './look.data';

/** The share of its flight size a bomb starts at: the pouch's longest side `seatedPx` over its own at launch `flightPx`. */
export function launchGrowStart(seatedPx: number, flightPx: number): number {
  if (!(seatedPx > 0) || !(flightPx > 0)) return 1;
  return Math.max(LAUNCH_GROW.min, Math.min(LAUNCH_GROW.max, seatedPx / flightPx));
}

/** Its size against its flight size `ms` into the flight, from `start` (an ease-out over `LAUNCH_GROW.ms`, up or down). */
export function launchGrowAt(ms: number, start: number): number {
  if (!(ms < LAUNCH_GROW.ms) || start === 1) return 1;
  const k = Math.max(0, ms) / LAUNCH_GROW.ms;
  return start + (1 - start) * (1 - (1 - k) * (1 - k));
}
