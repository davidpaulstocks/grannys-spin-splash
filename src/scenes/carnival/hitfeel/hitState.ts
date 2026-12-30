/** The hit feel of this session: its switch, the frame's length, and whether a hit is being handled now (so its coins and praise know to wait). */

import { featureOn } from '../../../systems/featureSwitch';
import { HITFEEL, HITFEEL_ON } from './hitfeel.data';

let on: boolean | null = null;

/** Set by tests (null: the link decides again). */
export function forceHitfeel(v: boolean | null): void {
  on = v;
}

export const hitfeelOn = (): boolean => (on ??= featureOn('hitfeel', HITFEEL_ON));

let frameMs = 1000 / 60;

/** A frame took `ms`; a single long one does not make a slow phone. */
export function noteFrame(ms: number): void {
  if (ms > 0) frameMs += (ms - frameMs) * 0.2;
}
export const frameNow = (): number => frameMs;

let handling = 0;

/** Runs `fn`, a hit being handled. */
export function asHit<T>(fn: () => T): T {
  handling++;
  try {
    return fn();
  } finally {
    handling--;
  }
}

/** True while a hit is being handled with the hit feel on. */
export const inHit = (): boolean => handling > 0 && hitfeelOn();

interface Waits {
  after?(ms: number, run: () => void): void;
}

/** For what is told of a blow a frame later, outside the hit itself: `run` waits as long as a hit's own reward does. */
export function afterSeen(fx: object, run: () => void): void {
  const { after } = fx as Waits;
  if (after && hitfeelOn() && HITFEEL.parts.order) after.call(fx, HITFEEL.rewardMs, run);
  else run();
}

/** Runs `run` once the blow has been seen: `ms` later inside a hit, at once anywhere else. */
export function afterBlow(fx: object, run: () => void, ms: number = HITFEEL.rewardMs): void {
  const { after } = fx as Waits;
  if (after && inHit() && HITFEEL.parts.order) after.call(fx, ms, run);
  else run();
}
