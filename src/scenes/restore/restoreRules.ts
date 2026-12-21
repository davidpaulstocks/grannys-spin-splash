/**
 * The contract's own small rules (pure, unit-tested; LEAD ONLY): where the three padlocks fall, how
 * many faded musicians may show, and how much more water a place asks. Lanes 3, 4 and 14 read these
 * rather than writing their own, so the sim, the script and the cast always agree.
 */

import {
  MAX_FADED_VISIBLE,
  SOAK_PLACE_CAP,
  SOAK_PLACE_STEP,
  SOAK_S,
  STAGE_MARK_SHARES,
  STAGE_MARKS_FIRST_PLACE,
} from './restore.data';
import type { CastSize } from './restore.types';

/** Musicians back at each of the three padlocks for a place of `musicians` (never decreasing, the last is the whole band). */
export function stageMarks(
  placeIndex: number,
  musicians: number,
): readonly [number, number, number] {
  const n = Math.max(1, Math.floor(musicians));
  const raw =
    placeIndex === 0
      ? STAGE_MARKS_FIRST_PLACE.map((m) => Math.min(m, n))
      : STAGE_MARK_SHARES.map((share) => Math.min(n, Math.ceil(share * n)));
  const first = Math.max(1, raw[0] ?? n);
  const second = Math.max(first, raw[1] ?? n);
  return [first, second, n];
}

/** Faded musicians that may stand on stage at once, with `backCount` already back. */
export function maxFadedVisible(placeIndex: number, backCount: number): number {
  if (backCount === 0) return MAX_FADED_VISIBLE.opening;
  return placeIndex === 0 ? MAX_FADED_VISIBLE.firstPlace : MAX_FADED_VISIBLE.later;
}

/** How much more water the place at `placeIndex` asks than the Garden (1 there, capped). */
export function placeSoakScale(placeIndex: number): number {
  return Math.min(SOAK_PLACE_CAP, 1 + SOAK_PLACE_STEP * Math.max(0, placeIndex));
}

/** Seconds of water at soak power 1 that bring back a musician of `size` at `placeIndex`. */
export function soakSecondsFor(size: CastSize, placeIndex: number): number {
  return SOAK_S[size] * placeSoakScale(placeIndex);
}
