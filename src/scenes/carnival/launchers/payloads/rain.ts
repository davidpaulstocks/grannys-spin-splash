/**
 * The rain (phase 3) as pure rules: where its cloud parks over the aimed spot, how far its rain has
 * fallen, what stands in its column of rain, and how it drifts toward the nearest creature it has not
 * yet rained on. Unit-tested in
 * `tests/unit/payPhase3.test.ts`; drawn by `RainFx.ts`.
 */

import type { Pt } from '../launcherRules';
import { RAIN } from './payload4.data';

/** Where a cloud for a shot landing at `at` parks: above it, never above `top`. */
export function cloudSpot(at: Pt, top: number): Pt {
  return { x: at.x, y: Math.max(top, at.y - RAIN.cloudLiftPx) };
}

/** Whether a thing at (x, y) of radius `r` stands in rain `width` px wide at `cx`, from `cloudY` to `groundY`. */
export function inRain(
  x: number,
  y: number,
  r: number,
  cx: number,
  cloudY: number,
  groundY: number,
  width: number,
): boolean {
  return Math.abs(x - cx) <= width / 2 + r && y + r >= cloudY && y - r <= groundY;
}

/** How far down its rain has fallen `age` s after its cloud parked at `cloudY`: never below `groundY`. */
export function rainReach(cloudY: number, groundY: number, age: number): number {
  return Math.min(groundY, cloudY + RAIN.fallPxS * Math.max(0, age));
}

/** The cloud's x after `dt` s drifting from `cx` toward `targetX` (never past it). */
export function driftToward(cx: number, targetX: number, dt: number): number {
  const most = RAIN.driftPxS * Math.max(0, dt);
  return cx + Math.max(-most, Math.min(most, targetX - cx));
}

/** The x the cloud drifts toward: the nearest thing (by x) between its cloud and ground not yet rained on. */
export function driftTarget<T extends { x: number; y: number; id: number }>(
  things: readonly T[],
  cx: number,
  cloudY: number,
  groundY: number,
  wet: ReadonlySet<number>,
): number | null {
  let best: number | null = null;
  for (const t of things) {
    if (wet.has(t.id) || t.y < cloudY || t.y > groundY) continue;
    if (best === null || Math.abs(t.x - cx) < Math.abs(best - cx)) best = t.x;
  }
  return best;
}
