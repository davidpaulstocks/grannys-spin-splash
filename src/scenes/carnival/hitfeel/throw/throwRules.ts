/** The rules of the throw and the touch (pure, unit-tested). */

import { featureOn } from '../../../../systems/featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../../systems/testSave';
import {
  BOMBFEEL_ON,
  BOMBFEEL_PARAM,
  FALLING,
  GRIP,
  KICK,
  LEAST_WIDE_CSS,
  MARKS_LEAN_ON,
} from './throw.data';

let on: boolean | null = null;
export const bombFeelOn = (): boolean => (on ??= featureOn(BOMBFEEL_PARAM, BOMBFEEL_ON));
/** Set by tests; null reads the link again. */
export function forceBombFeel(v: boolean | null): void {
  on = v;
}

let lean: boolean | null = null;
/** Whether the pull shows its fewest marks (pure over its inputs). */
export function leanMarks(search: string, links: boolean, was: boolean = MARKS_LEAN_ON): boolean {
  const v = links ? new URLSearchParams(search).get('marks') : null;
  return v === 'lean' || (v !== 'full' && was);
}
export const marksLean = (): boolean => (lean ??= leanMarks(pageSearch(), TEST_LINKS_ENABLED));

/** How far the launcher has sunk `ms` after a finger went down, px: all at once, then back up. */
export function gripAt(ms: number): number {
  if (ms < 0 || ms >= GRIP.ms) return 0;
  if (ms <= GRIP.holdMs) return GRIP.px;
  return GRIP.px * (1 - (ms - GRIP.holdMs) / (GRIP.ms - GRIP.holdMs));
}

/** How far the launcher is knocked back `ms` after a release, 1 at the most; under 0 it has come past its place. */
export function kickAt(ms: number): number {
  const K = KICK;
  if (ms < 0 || ms >= K.restMs) return 0;
  if (ms < K.inMs) return ms / K.inMs;
  if (ms < K.outMs) {
    const t = (ms - K.inMs) / (K.outMs - K.inMs);
    return 1 - (1 + K.past) * (1 - (1 - t) ** 2);
  }
  return -K.past * (1 - (ms - K.outMs) / (K.restMs - K.outMs));
}

/** The kick's strength for a pull of `power` (null: a tap). */
export const kickOf = (power: number | null): number =>
  power === null ? KICK.tap : KICK.tap + (1 - KICK.tap) * Math.max(0, Math.min(1, power));

/** The radius a bomb is drawn at, never narrower on the glass than a finger can follow; `k` is css px a logical px. */
export const leastBomb = (r: number, k: number): number =>
  Math.max(r, LEAST_WIDE_CSS / 2 / Math.max(0.05, k));

/** The shares of the way the drops fall off at. */
export const dropShares = (): number[] =>
  Array.from(
    { length: FALLING.drops },
    (_, i) => FALLING.from + ((FALLING.to - FALLING.from) * i) / (FALLING.drops - 1),
  );
