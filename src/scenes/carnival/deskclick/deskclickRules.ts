/** Point, click, hit as pure rules (unit-tested): the gate, which creature a click means, when a held button throws, how a locked bomb flies. */

import { featureOn } from '../../../systems/featureSwitch';
import { BOLT_SPEED } from '../carnival.data';
import type { AimEntry } from '../controls/aimRules';
import { isGoldThing } from '../duel/goldLive';
import { fingerNow } from '../touchfix/touchState';
import { DESKCLICK, DESKCLICK_ON, DESKCLICK_PARAM } from './deskclick.data';

interface Pt {
  readonly x: number;
  readonly y: number;
}

let switchOn: boolean | null = null;
let armed = false;
/** The mouse's scheme is the one in play. */
export const armDeskClick = (on: boolean): void => {
  armed = on;
};
/** Set by tests. */
export const forceDeskClick = (on: boolean | null): void => {
  switchOn = on;
};
/** It applies now: the switch is on, the mouse's scheme is in play and no finger is the pointer. */
export const deskClicking = (): boolean =>
  armed && (switchOn ??= featureOn(DESKCLICK_PARAM, DESKCLICK_ON)) && !fingerNow();

/** Where the player sees an entry. */
export const seenAt = (e: AimEntry): Pt => e.seen ?? e.t;

/** What a click at `at` means: the nearest thing whose seen body is under the cursor or within the catch, or null (the open grass). */
export function pickClick(at: Pt, entries: readonly AimEntry[], keepId?: number): AimEntry | null {
  const D = DESKCLICK;
  let best: AimEntry | null = null;
  let least = Infinity;
  for (const e of entries) {
    const s = seenAt(e);
    const gap = Math.hypot(at.x - s.x, at.y - s.y) - e.t.r;
    const gold = isGoldThing(e.id);
    const kept = e.id === keepId ? D.keepPx : 0;
    if (gap > (e.t.fixed && !e.t.prize ? D.fixedPx : D.catchPx + kept)) continue;
    // Of two bodies under the cursor, the one whose middle it is nearer to, big or small.
    const near = gap > 0 ? gap : (gap / e.t.r) * D.insidePx;
    const score =
      near - (e.id === keepId ? D.stickPx : 0) - (gold ? 1000 : e.t.prize ? D.prizePx : 0);
    if (score < least) {
      least = score;
      best = e;
    }
  }
  return best;
}

/** Whether the held button throws now: never with it up, and no closer than the hold's own beat. */
export const heldThrowDue = (
  holding: boolean,
  now: number,
  last: number,
  ready: boolean,
): boolean => holding && ready && now - last >= DESKCLICK.holdMs;

/** The pouch's refill after a mouse's throw, ms. */
export const clickReloadMs = (was: number, boss: boolean): number => {
  const ms = Math.round(was * DESKCLICK.reloadShare);
  return boss ? Math.max(ms, DESKCLICK.bossReloadMs) : ms;
};

/** One frame of a locked bomb at `b`, `leftS` from landing: straight at where its creature is now, at the pace that lands it in time. */
export function trackStep(
  b: Pt,
  to: Pt,
  leftS: number,
  dt: number,
): { angle: number; left: number; speed: number } {
  const left = Math.max(1, Math.hypot(to.x - b.x, to.y - b.y));
  return {
    angle: Math.atan2(to.y - b.y, to.x - b.x),
    left,
    speed: left / Math.max(leftS, dt, 1e-3) / BOLT_SPEED,
  };
}

/** Which bomb of a fan goes to the locked creature: the middle one (the first of the two of an even fan). */
export const mainOffset = (spread: readonly number[]): number =>
  spread.reduce((a, o) => (Math.abs(o) < Math.abs(a) - 1e-9 ? o : a), spread[0] ?? 0);
