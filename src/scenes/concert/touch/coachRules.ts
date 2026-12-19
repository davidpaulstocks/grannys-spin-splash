/** When the touch coach shows and where its hand is (pure, unit-tested): a drag-the-gun demo, then a FIRE press. */

import {
  COACH_BEATS,
  COACH_IDLE_RETURN_MS,
  COACH_MAX_INTERRUPTS,
  COACH_START_MS,
} from './touch.data';
import { THUMB_COACH_BEATS } from './thumb.data';

/** What the coach needs to know to decide whether to show. */
export interface CoachFacts {
  readonly now: number;
  readonly openedAt: number;
  /** When a finger last touched the screen (null: never). */
  readonly lastTouchAt: number | null;
  /** How many times a touch has stopped a showing coach. */
  readonly interrupts: number;
  readonly grabUsed: boolean;
  readonly firePressed: boolean;
}

/** True when the coach should be showing: from the start until a real drag and FIRE press, and again once after the player has been idle. */
export function coachShows(f: CoachFacts): boolean {
  if (f.grabUsed && f.firePressed) return false;
  if (f.now - f.openedAt < COACH_START_MS) return false;
  if (f.interrupts >= COACH_MAX_INTERRUPTS) return false;
  if (f.lastTouchAt === null) return true;
  return f.now - f.lastTouchAt >= COACH_IDLE_RETURN_MS;
}

/** The length of one round of the demo, ms. */
export const COACH_ROUND_MS = Object.values(COACH_BEATS).reduce((a, b) => a + b, 0);
/** The length of one round of the one-thumb demo (no FIRE step), ms. */
export const THUMB_ROUND_MS = Object.values(THUMB_COACH_BEATS).reduce((a, b) => a + b, 0);

/** Where the demo is: the drag progress 0 (at the gun) to 1 (at the target), whether the jet runs, and whether the hand is on FIRE (and pressing). */
export interface CoachFrame {
  readonly drag: number;
  readonly jet: boolean;
  readonly onFire: boolean;
  /** 0..1 how far the hand has travelled from the gun spot to FIRE (during the toFire beat), 1 while on FIRE. */
  readonly toFire: number;
  readonly pressing: boolean;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** The demo's frame `ms` into a round (it repeats). With `thumb` it is only the drag, the finger down throughout. */
export function coachFrame(ms: number, thumb = false): CoachFrame {
  if (thumb) return thumbFrame(ms);
  const b = COACH_BEATS;
  let t = ms % COACH_ROUND_MS;
  const still = { drag: 0, jet: false, onFire: false, toFire: 0, pressing: false };
  if (t < b.rest) return still;
  t -= b.rest;
  if (t < b.out) return { ...still, drag: smooth(t / b.out), jet: true };
  t -= b.out;
  if (t < b.hold) return { ...still, drag: 1, jet: true };
  t -= b.hold;
  if (t < b.back) return { ...still, drag: 1 - smooth(t / b.back), jet: true };
  t -= b.back;
  if (t < b.toFire) return { ...still, toFire: smooth(t / b.toFire) };
  t -= b.toFire;
  return {
    ...still,
    toFire: 1,
    onFire: true,
    pressing: t > b.press * 0.35 && t < b.press * 0.75,
    jet: t > b.press * 0.35 && t < b.press * 0.75,
  };
}

/** The one-thumb demo: rest at the gun, then the thumb is down for the drag out, the hold and the drag back; the water flows with it. */
function thumbFrame(ms: number): CoachFrame {
  const b = THUMB_COACH_BEATS;
  let t = ms % THUMB_ROUND_MS;
  const still = { drag: 0, jet: false, onFire: false, toFire: 0, pressing: false };
  if (t < b.rest) return still;
  t -= b.rest;
  const down = { ...still, jet: true, pressing: true };
  if (t < b.out) return { ...down, drag: smooth(t / b.out) };
  t -= b.out;
  if (t < b.hold) return { ...down, drag: 1 };
  t -= b.hold;
  return { ...down, drag: 1 - smooth(Math.min(1, t / b.back)) };
}
