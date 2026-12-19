/** When a stalled new player is thrown a rescue treat, and what it pays (pure, unit-tested). */

import { RESCUE_GAP_SHARE, RESCUE_STALL_MS, RESCUE_UNTIL_MS } from './rescue.data';

/** What the rescue rule reads each frame. */
export interface RescueInput {
  /** The place's index on the journey (only the Garden, 0, has a rescue). */
  readonly placeIndex: number;
  /** Milliseconds of play so far. */
  readonly playMs: number;
  /** When (playMs) the player last bought a musician, or 0 before any. */
  readonly lastProgressMs: number;
  /** When (playMs) the last rescue was thrown, or -Infinity before any. */
  readonly lastRescueMs: number;
  /** Coins the next musician still lacks (price less the bank), or null when the band is full. */
  readonly gap: number | null;
}

/** True when a rescue should be thrown now. */
export function rescueDue(i: RescueInput): boolean {
  if (i.placeIndex !== 0 || i.playMs >= RESCUE_UNTIL_MS) return false;
  if (i.gap === null || i.gap <= 0) return false;
  return (
    i.playMs - i.lastProgressMs >= RESCUE_STALL_MS && i.playMs - i.lastRescueMs >= RESCUE_STALL_MS
  );
}

/** What a hit on the rescue pays: a share of the gap, at least 1. */
export function rescuePay(gap: number): number {
  return Math.max(1, Math.round(gap * RESCUE_GAP_SHARE));
}
