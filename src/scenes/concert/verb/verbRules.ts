/** The blast's rules, pure: the beat window, the bullseye, moving targets, the chain's tier, held pressure and near misses. */

import {
  BEAT_WINDOW_MS,
  BULLSEYE_SHARE,
  CHAIN_TIERS,
  HOLD_PRESS_MS,
  MOVING_PX_PER_S,
  NEAR_MISS_PX,
  PRESSURE_JET,
} from './verb.data';

/** True when `phase` (0 to 1 through a beat of `beatMs`) is within `windowMs` of the nearest beat. Without sound the phase is 0 and every moment is on a beat only at the line itself. */
export function onBeat(phase: number, beatMs: number, windowMs: number = BEAT_WINDOW_MS): boolean {
  if (beatMs <= 0) return false;
  const p = phase - Math.floor(phase);
  return Math.min(p, 1 - p) * beatMs <= windowMs;
}

/** True when a hit at (`dx`, `dy`) from an instrument's centre, radius `r`, is a bullseye. */
export function isBullseye(dx: number, dy: number, r: number): boolean {
  return r > 0 && Math.hypot(dx, dy) <= r * BULLSEYE_SHARE;
}

/** True when something moved (`dx`, `dy`) in `dtMs` fast enough to count as a moving target. */
export function isMoving(dx: number, dy: number, dtMs: number): boolean {
  return dtMs > 0 && (Math.hypot(dx, dy) * 1000) / dtMs >= MOVING_PX_PER_S;
}

/** Which tier (1 to 4) a chain of `count` has reached: 0 below the first word. */
export function chainTier(count: number): number {
  let tier = 0;
  CHAIN_TIERS.forEach((at, i) => {
    if (count >= at) tier = i + 1;
  });
  return tier;
}

/** How many presses a trigger held for `heldMs` has earned since `paid` of them were counted. */
export function holdPresses(heldMs: number, paid: number, everyMs: number = HOLD_PRESS_MS): number {
  return Math.max(0, Math.floor(heldMs / everyMs) - paid);
}

/** The jet's width for the pressure `level` (0 to 1): exactly 1 idle, never less. */
export function jetWidth(level: number, surging: boolean): number {
  if (surging) return 1 + PRESSURE_JET.surge;
  return 1 + PRESSURE_JET.full * Math.min(1, Math.max(0, level));
}

/** The gap from a point to an instrument's edge: negative inside it. */
export function edgeGap(px: number, py: number, x: number, y: number, r: number): number {
  return Math.hypot(px - x, py - y) - r;
}

/** True when the aim is just outside an instrument (a near miss): in the band from its edge to `NEAR_MISS_PX` out. */
export function isNearMiss(gap: number): boolean {
  return gap > 0 && gap <= NEAR_MISS_PX;
}

/** A "#rrggbb" string as a number (0xffffff for anything else). */
export function hexToInt(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  return m?.[1] ? parseInt(m[1], 16) : 0xffffff;
}
