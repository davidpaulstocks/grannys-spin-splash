/** The health row's pure rules (unit-tested): what each drop shows, and how much shield is left. */

import { pipFill } from './soakRules';

/** Drop `i` of `n` after `taken` of `total` splashes, the first `shield` of them a shield's: a shield (cracked once filled) or a water drop, and how full. */
export function rowLook(
  i: number,
  taken: number,
  total: number,
  n: number,
  shield: number,
): { shield: boolean; fill: number } {
  const isShield = i < Math.round((Math.max(0, shield) * n) / Math.max(1, total));
  return { shield: isShield, fill: pipFill(i, taken, total, n) };
}

/** Shield splashes still to take before the body is reached (the shell shows while this is above 0). */
export function shellLeft(taken: number, shield: number): number {
  return Math.max(0, Math.floor(shield) - Math.max(0, taken));
}
