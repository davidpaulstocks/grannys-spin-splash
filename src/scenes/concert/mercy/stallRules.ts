/** The stall breaker's rules (pure, unit-tested): numbers in stall.data.ts. */

import { MERCY_PLACES } from './mercy.data';
import {
  NEW_PLACE_RELAX_FROM_MS,
  NEW_PLACE_STEP_MS,
  STALL_BREAK_MS,
  STALL_RELAX_FROM_MS,
  STALL_STEP_MS,
} from './stall.data';

/** The entry for padlock `n` (the third's for anything past it). */
function at(list: readonly number[], n: number): number {
  return list[Math.min(Math.max(0, n), list.length - 1)] ?? Infinity;
}

/**
 * Musicians the wait alone forgives: none before the padlock's relax time, then one, and one more
 * every `STALL_STEP_MS`; never so many that nobody must play (`seated - 1`).
 */
export function stallForgive(waitingMs: number, padlockIndex: number, seated: number): number {
  const from = at(STALL_RELAX_FROM_MS, padlockIndex);
  if (seated < 2 || waitingMs < from) return 0;
  const steps = 1 + Math.floor((waitingMs - from) / STALL_STEP_MS);
  return Math.min(seated - 1, steps);
}

/** True once the padlock has waited long enough that it simply breaks. */
export function stallBreaks(waitingMs: number, padlockIndex: number): boolean {
  return waitingMs >= at(STALL_BREAK_MS, padlockIndex);
}

/**
 * Extra forgiveness for a new place's FIRST padlock (place index 1 and up; the Garden has its own
 * rules): after `NEW_PLACE_RELAX_FROM_MS` of the place being open, one more musician per `NEW_PLACE_STEP_MS`.
 */
export function newPlaceForgive(
  placeIndex: number,
  padlockIndex: number,
  openMs: number,
  seated: number,
): number {
  if (placeIndex < 1 || padlockIndex !== 0 || seated < 2 || openMs < NEW_PLACE_RELAX_FROM_MS) {
    return 0;
  }
  const steps = 1 + Math.floor((openMs - NEW_PLACE_RELAX_FROM_MS) / NEW_PLACE_STEP_MS);
  return Math.min(seated - 1, steps);
}

/**
 * Coins that make the next chair affordable the moment the FIRST padlock breaks in the first
 * places, so there is always one visible next thing the player can take; 0 otherwise.
 */
export function afterBreakGift(
  placeIndex: number,
  padlocksNow: number,
  coins: number,
  price: number,
): number {
  if (placeIndex < 0 || placeIndex >= MERCY_PLACES || padlocksNow !== 1 || price <= 0) return 0;
  return Math.max(0, price - coins);
}

/** True while the lit "next chair" window of an after-break moment is open (`untilMs` is an absolute time, or -Infinity). */
export function nextChairLit(nowMs: number, untilMs: number): boolean {
  return nowMs < untilMs;
}
