/** The health row's pure rules (unit-tested): what each drop shows, and how much shield is left. */

import { dropLevel } from './dropRules';

/**
 * Drop `i` of `n` after `taken` of `total` splashes, the first `shield` of them a shield's: a shield or a
 * water drop, and how full it still is (1 full, 0 emptied). The row empties from the right, so the
 * shields (taken first) are its rightmost drops.
 */
export function rowLook(
  i: number,
  taken: number,
  total: number,
  n: number,
  shield: number,
): { shield: boolean; level: number } {
  const shields = Math.round((Math.max(0, shield) * n) / Math.max(1, total));
  return { shield: i >= n - shields, level: dropLevel(i, taken, total, n) };
}

/** Shield splashes still to take before the body is reached (the shell shows while this is above 0). */
export function shellLeft(taken: number, shield: number): number {
  return Math.max(0, Math.floor(shield) - Math.max(0, taken));
}
