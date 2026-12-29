/**
 * HOLD's twelve event names, never invented elsewhere: `hold-on|off/alive-30|60|120|180/start`,
 * `hold/dive/start` (the first dive seen), `hold/hit/start` (the first heart lost to one),
 * `hold/ko/start` (the first knock-out that costs the place) and `hold/again/start` (the first shot after
 * a place began again). Each at most once a session.
 */

import * as poki from '../../../poki';
import type { HoldArm } from './holdRules';

export const HOLD_EVENTS = ['dive', 'hit'] as const;
/** `ko` (every knock-out is `jeop/ko-...` already) and `again` made room for `gardenlen/quick/start|complete`: still said, never sent. */
export type HoldEvent = (typeof HOLD_EVENTS)[number] | 'ko' | 'again';

const sent = new Set<string>();

function once(category: string, what: string): void {
  const key = `${category}/${what}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(category, what, 'start');
}

/** The session reached a survival mark in its arm. */
export function holdAlive(arm: HoldArm, seconds: number): void {
  once(`hold-${arm}`, `alive-${seconds}`);
}

export function holdEvent(what: HoldEvent): void {
  if ((HOLD_EVENTS as readonly HoldEvent[]).includes(what)) once('hold', what);
}

/** Forgets what was sent (tests). */
export function resetHoldFunnel(): void {
  sent.clear();
}
