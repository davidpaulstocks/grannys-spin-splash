/** The soft pull as pure rules (no Phaser, unit-tested): a finger's full pull length and power curve. */

import { featureOn } from '../../../systems/featureSwitch';
import type { PullLimits } from '../controls/pullMap';
import { logicalFor } from '../touchfix/touchfixRules';
import { SOFT_PULL, SOFT_PULL_ON, SOFT_PULL_PARAM } from './softpull.data';

let forced: boolean | null = null;
/** Set by tests. */
export const forceSoftPull = (on: boolean | null): void => {
  forced = on;
};
export const softPullOn = (): boolean => forced ?? featureOn(SOFT_PULL_PARAM, SOFT_PULL_ON);

/** A finger's full pull in logical px: never longer than the asked one, never shorter than the dead drag plus a little. */
export function softFullPx(asked: number, minPx: number, k?: number): number {
  const comfy = logicalFor(SOFT_PULL.fullCssPx, k);
  return Math.max(minPx * 2, Math.min(asked, comfy));
}

/** `limits` with a finger's comfortable full pull (applied where the limits are first made). */
export function softLimits(limits: PullLimits, touch: boolean, on: boolean = softPullOn(), k?: number): PullLimits {
  if (!on || !touch) return limits;
  return { ...limits, fullPx: softFullPx(limits.fullPx, limits.minPx, k) };
}

/** `limits` with the generous power curve (applied last, after the room and band limits that set their own). */
export function softCurve(limits: PullLimits, touch: boolean, on: boolean = softPullOn()): PullLimits {
  return on && touch ? { ...limits, curve: SOFT_PULL.curve } : limits;
}

/** The power for a pull of `share` (0 to 1) of the full pull. */
export const softPower = (share: number): number => Math.pow(Math.max(0, Math.min(1, share)), SOFT_PULL.curve);
