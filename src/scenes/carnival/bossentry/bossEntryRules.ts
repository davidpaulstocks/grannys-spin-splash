/** The live boss entrance's rules (pure, unit-tested): when hits count, where the cheer balloons start. */

import { BOSS_ENTRY, BOSS_LIVE_ENTRY_ON } from './bossEntry.data';

/** Whether a boss in `state`, `ms` into it, can be hurt early (the entrance's second half). */
export function liveHittable(state: string, ms: number, on: boolean = BOSS_LIVE_ENTRY_ON): boolean {
  return on && state === 'intro' && ms >= BOSS_ENTRY.hittableMs;
}

/** The cheer balloons' spots: spread evenly across the boss under his rest spot, kept inside the field. */
export function balloonSpots(
  cx: number,
  restY: number,
  size: number,
  left: number,
  right: number,
  n: number,
): { x: number; y: number }[] {
  const half = size * BOSS_ENTRY.balloonSpread;
  const y = restY + size * BOSS_ENTRY.balloonBelow;
  const lo = left + BOSS_ENTRY.balloonEdgePx;
  const hi = right - BOSS_ENTRY.balloonEdgePx;
  return Array.from({ length: n }, (_, i) => {
    const k = n <= 1 ? 0 : (i / (n - 1)) * 2 - 1;
    // A gentle smile: the outer ones a little higher, so they do not read as a wall.
    return { x: Math.min(hi, Math.max(lo, cx + k * half)), y: y - Math.abs(k) * size * 0.15 };
  });
}
