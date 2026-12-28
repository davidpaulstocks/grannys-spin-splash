/** Pure rules of the eye's push-in (unit-tested): a kick draws the eye toward the stage, then it eases back; kicks add up to a limit. */

import { PUSH } from './props.data';

/** `push` after `dtMs` of easing back toward 0. */
export function easePush(push: number, dtMs: number): number {
  return push * Math.exp(-Math.max(0, dtMs) / PUSH.tauMs);
}

/** `push` with one more kick of `amount`, never past the limit. */
export function kickPush(push: number, amount: number): number {
  return Math.min(PUSH.max, push + amount);
}

/** What the scene did since the last frame, as far as the eye cares. */
export interface Happened {
  readonly boss: boolean;
  readonly shaking: boolean;
  readonly alive: number;
}

/** The kick a frame earns, given what happened now and before, and how long since the last small one. */
export function kickFor(
  now: Happened,
  before: Happened,
  sinceLastPopMs: number,
): { amount: number; pop: boolean } {
  if (now.boss && !before.boss) return { amount: PUSH.boss, pop: false };
  if (now.shaking && !before.shaking) return { amount: PUSH.shake, pop: false };
  if (now.alive < before.alive && sinceLastPopMs >= PUSH.popGapMs)
    return { amount: PUSH.pop, pop: true };
  return { amount: 0, pop: false };
}
