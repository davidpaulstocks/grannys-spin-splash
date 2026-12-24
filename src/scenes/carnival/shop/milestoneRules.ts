/**
 * Saving up you can see, as pure rules (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.1 to 3.3; unit-tested
 * in `tests/unit/barMilestones.test.ts`): how much of the next launcher's picture is in colour, which
 * notch is due to pulse, the ring's glow by the notches passed, and a pulse's swell. Shares are 0 to 1.
 */

import { MILESTONE } from './shop.data';

/** The share of the next launcher's picture in colour, from the bottom up: the bar's own share. */
export function colourShare(share: number): number {
  return Math.min(1, Math.max(0, share));
}

/** Which notches `share` is past: a launcher first seen with gold already saved never pulses for those. */
export function passedAt(share: number): boolean[] {
  return MILESTONE.steps.map((s) => share >= s / 100);
}

/** The lowest notch the bar showing `shown` is past that has not pulsed yet (its index), or -1. */
export function notchDue(shown: number, fired: readonly boolean[]): number {
  return MILESTONE.steps.findIndex((s, i) => !fired[i] && shown >= s / 100);
}

/** The ring's glow at rest once the notches in `fired` have pulsed: one step up for each, to the highest. */
export function glowStep(fired: readonly boolean[]): number {
  return MILESTONE.glow[fired.lastIndexOf(true) + 1] ?? MILESTONE.glow[0] ?? 0;
}

/** A pulse's swell `ms` after it began: up to 1 + `swell` and back over `swellMs`. */
export function notchSwell(ms: number): number {
  if (!(ms >= 0) || ms >= MILESTONE.swellMs) return 1;
  return 1 + MILESTONE.swell * Math.sin((ms / MILESTONE.swellMs) * Math.PI);
}
