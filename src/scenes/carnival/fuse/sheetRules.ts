/** Pure rules of the dust sheet (strategy F2) and the egg: when the foot shows, which silhouette a shot makes, when the sheet comes off, how a near shot nudges it. */

import { SHEET } from './sheet.data';

/** 0 to 1: how far the foot is out at `ms` (it comes out, waits, and goes back; once). */
export function footOut(ms: number): number {
  const t = (ms - SHEET.footAtMs) / SHEET.footMs;
  if (t <= 0 || t >= 1) return 0;
  return t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1;
}

/** True when the sheet should come off now. */
export function shouldUnveil(ms: number, unveiled: boolean): boolean {
  return !unveiled && ms >= SHEET.unveilAtMs;
}

/** Which silhouette the nth hit shows (they take turns, never the same twice running). */
export function silhouetteFor(hitIndex: number): number {
  return hitIndex % SHEET.silhouettes;
}

/** The nudge a shot landing `dist` px away pushes the sheet, toward the shot: a vector no longer than the cap, zero when far. */
export function nudgeToward(dx: number, dy: number): { x: number; y: number } {
  const dist = Math.hypot(dx, dy);
  if (dist > SHEET.nearPx || dist < 1) return { x: 0, y: 0 };
  const k = (1 - dist / SHEET.nearPx) * SHEET.nudgePx;
  return { x: (dx / dist) * k, y: (dy / dist) * k };
}
