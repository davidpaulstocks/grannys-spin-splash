/** The chest reveal's clock (pure, unit-tested). */

import {
  CHEST_REVEAL_CLOSE_AFTER_MS,
  CHEST_REVEAL_IGNORE_PRESS_MS,
  CHEST_REVEAL_POWER_AT_MS,
  CHEST_REVEAL_POWER_MS,
} from './chestReveal.data';
import { HANDOVER_FAST_REVEAL_MS } from '../bus/handover.data';

/** When the reveal closes by itself, ms from its first frame. */
export const CHEST_REVEAL_TOTAL_MS =
  CHEST_REVEAL_POWER_AT_MS + CHEST_REVEAL_POWER_MS + CHEST_REVEAL_CLOSE_AFTER_MS;

/** The same, once a press has sped the hand-over up (the POWER count fits inside it). */
export function chestRevealTotalMs(fast: boolean): number {
  return fast ? Math.min(HANDOVER_FAST_REVEAL_MS, CHEST_REVEAL_TOTAL_MS) : CHEST_REVEAL_TOTAL_MS;
}

/** The POWER number shown `elapsedMs` after the first frame: counts from `from` to `to` between its start and end. */
export function powerShown(elapsedMs: number, from: number, to: number): number {
  const t = (elapsedMs - CHEST_REVEAL_POWER_AT_MS) / CHEST_REVEAL_POWER_MS;
  if (t <= 0) return from;
  if (t >= 1) return to;
  return Math.round(from + (to - from) * (1 - (1 - t) * (1 - t)));
}

/** True when a press `elapsedMs` after the first frame closes the reveal (not the press that opened the chest). */
export function pressCloses(elapsedMs: number): boolean {
  return elapsedMs >= CHEST_REVEAL_IGNORE_PRESS_MS;
}
