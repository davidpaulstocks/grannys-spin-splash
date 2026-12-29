/** The fence splat's pure rules (unit-tested): which landing earns one, whose place it takes, and how it looks as it ages. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { FENCE_SPLAT as F, FENCE_SPLAT_ON, FENCE_SPLAT_PARAM } from './fenceSplat.data';

export function fenceSplatOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = FENCE_SPLAT_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(FENCE_SPLAT_PARAM) === '0');
}

/** A full pull (never a tap) that came down on the back line. */
export const splatEarned = (power: number | null, depth: number): boolean =>
  power !== null && power >= F.fromPower && depth >= F.fromDepth;

export const SPLAT_LIFE_MS = F.popMs + F.holdMs + F.fadeMs;
export const splatCap = (light: boolean): number => F.cap[light ? 1 : 0];
export const dripsFor = (light: boolean): number => F.drips[light ? 1 : 0];

/** Which of the slots (their ages, ms; null: free) the next splat takes: a free one, else the oldest. */
export function slotFor(ages: readonly (number | null)[]): number {
  const free = ages.indexOf(null);
  if (free >= 0) return free;
  return ages.reduce<number>((best, a, i) => ((a ?? 0) > (ages[best] ?? 0) ? i : best), 0);
}

/** Its size (1 at rest) and darkness at `ms`, or null once it has dried. */
export function splatLook(ms: number): { scale: number; alpha: number } | null {
  if (ms < 0 || ms >= SPLAT_LIFE_MS) return null;
  const k = Math.min(1, ms / F.popMs);
  const scale = 0.3 + 0.7 * (1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
  const drying = Math.max(0, ms - F.popMs - F.holdMs) / F.fadeMs;
  return { scale, alpha: F.alpha * (1 - drying) };
}

/** How far run `i` has got at `ms`, 0 to 1: quick at first, then slower. */
export function dripShare(ms: number, i: number): number {
  const k = Math.max(0, Math.min(1, (ms - F.popMs * 0.6 - i * F.dripGapMs) / F.dripMs));
  return 1 - (1 - k) ** 2.2;
}
