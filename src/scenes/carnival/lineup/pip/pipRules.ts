/**
 * The Line-Up badge's pure rules (unit-tested in `tests/unit/pipRules.test.ts`): how big the launcher's
 * picture is drawn, how many ring segments are lit for a hold's progress, whether the "new launcher"
 * sparkle is still on, and the teaching hand's timeline.
 */

import { showcaseFit } from '../../launchers/art/showcase';
import { FACE, HAND, NEW_MS, PICTURE_SHARE, RING } from './pip.data';

/** Ring segments lit for hold progress `k` (0 to 1). */
export function ringLit(k: number, segments: number = RING.segments): number {
  return Math.max(0, Math.min(segments, Math.round(k * segments)));
}

/** The scale for a picture `w` x `h` on the baked face (`card`: a new card, fitted by its longer side). */
export function pictureScale(w: number, h: number, card: boolean): number {
  return showcaseFit(FACE * PICTURE_SHARE, w, h, card);
}

/** The badge's scale for a HUD face of `face` px. */
export function badgeScale(face: number): number {
  return face / FACE;
}

/** True while a launcher put in her hands at `since` (ms, -1 none) is still "new" at `now`. */
export function newGlowOn(since: number, now: number): boolean {
  return since >= 0 && now - since < NEW_MS;
}

/** Whether the teaching hand is due: never taught, two launchers or more owned, the badge calm long enough. */
export function handDue(teachDone: readonly string[], owned: number, calmMs: number): boolean {
  return !teachDone.includes(HAND.teachKey) && owned >= HAND.ownedAtLeast && calmMs >= HAND.calmMs;
}

/** One cycle of the hand, ms. */
export const HAND_CYCLE_MS = HAND.reachMs + HAND.holdMs + HAND.liftMs + HAND.restMs;

/**
 * The hand at `t` ms into its show: `offset` px below the badge's centre the fingertip is (0 pressing),
 * `fill` the ring it fills (0 to 1), `alpha`, and `done` once both cycles are over.
 */
export function handAt(t: number): { offset: number; fill: number; alpha: number; done: boolean } {
  if (t >= HAND_CYCLE_MS * HAND.cycles) return { offset: HAND.reachPx, fill: 0, alpha: 0, done: true };
  const c = Math.max(0, t) % HAND_CYCLE_MS;
  const first = t < HAND_CYCLE_MS;
  const last = t >= HAND_CYCLE_MS * (HAND.cycles - 1);
  const ease = (x: number): number => 1 - (1 - x) * (1 - x);
  if (c < HAND.reachMs) {
    const k = ease(c / HAND.reachMs);
    return { offset: HAND.reachPx * (1 - k), fill: 0, alpha: first ? k : 1, done: false };
  }
  const h = c - HAND.reachMs;
  if (h < HAND.holdMs) return { offset: 0, fill: h / HAND.holdMs, alpha: 1, done: false };
  const l = h - HAND.holdMs;
  if (l < HAND.liftMs) {
    const k = ease(l / HAND.liftMs);
    return { offset: HAND.reachPx * k, fill: 1 - k, alpha: last ? 1 - k : 1, done: false };
  }
  return { offset: HAND.reachPx, fill: 0, alpha: last ? 0 : 1, done: false };
}
