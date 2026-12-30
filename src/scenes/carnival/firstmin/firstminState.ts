/** The first minute's session state (held in the module, nothing saved): how many friendly creatures are still to be placed, and the first hit's one-time pop. */

import { first10Live } from '../first10/first10State';
import type { CarnivalFx } from '../CarnivalFx';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { COLOUR } from '../../../utils/colour';
import { FIRSTMIN } from './firstmin.data';
import { afterBlow } from '../hitfeel/hitState';
import { firstminOn } from './firstminRules';

let seen = false;
let left = 0;
let placed = 0;
let popped = false;
let popAt = -1e9;
let bound: { fx: CarnivalFx; freeze: () => void } | null = null;

/** Binds the scene's effects for the first-hit pop (`attachFirstmin`). */
export function bindFirstmin(b: { fx: CarnivalFx; freeze: () => void } | null): void {
  bound = b;
}

/**
 * The next friendly slot, or -1 when none: armed once, on the first frame the first-ever opening is live, so only that
 * player's first Garden ever has them.
 */
export function nextFriendly(): number {
  if (!firstminOn() || !first10Live()) return -1;
  if (!seen) {
    seen = true;
    left = FIRSTMIN.friendly.count;
  }
  if (left <= 0) return -1;
  return placed;
}

/** A friendly creature was placed. */
export function noteFriendly(): void {
  left--;
  placed++;
}

/** The session's first splash: a ring, a handful of coins and a chord, once. Only while the opening is live. */
export function firstHitPop(x: number, y: number): void {
  if (popped || !bound || !firstminOn() || !first10Live()) return;
  popped = true;
  popAt = performance.now();
  const f = FIRSTMIN.firstHit;
  bound.fx.ring(x, y, f.ring, COLOUR.sunnyGold);
  const { fx } = bound;
  afterBlow(fx, () => fx.coins(x, y, f.coins, f.gold));
  bound.freeze();
  audioOrchestra.accent('combo', f.accentStep);
}

/** Whether the first-hit pop played within the last `ms` (a lesson's own cheer then stays quiet, so the two are not doubled). */
export const firstHitRecent = (ms: number): boolean => performance.now() - popAt < ms;

/** Forgets the session (tests). */
export function resetFirstmin(): void {
  seen = popped = false;
  popAt = -1e9;
  left = placed = 0;
  bound = null;
}
