/** The growing brush (pure, unit-tested): the radius of colour a landing leaves and the soak power, by ladder rung. */

import {
  BRUSH_BASE_PX,
  BRUSH_MAX_SCALE,
  BRUSH_PER_RUNG,
  POWER_CAP,
  POWER_PER_RUNG,
} from '../restore.data';

/** How many rungs `gunId` stands above the starter on `ladder` (0 at the starter or below, or when unknown). */
export function rungOf(ladder: readonly string[], starterId: string, gunId: string): number {
  const at = ladder.indexOf(gunId);
  if (at < 0) return 0;
  return Math.max(0, at - Math.max(0, ladder.indexOf(starterId)));
}

/** The brush's width as a multiple of the starter's: +10% a rung, never above `BRUSH_MAX_SCALE`. */
export function brushScale(rung: number): number {
  return Math.min(BRUSH_MAX_SCALE, 1 + BRUSH_PER_RUNG * Math.max(0, rung));
}

/** The radius of colour a landing leaves, px. */
export function brushRadiusFor(rung: number): number {
  return BRUSH_BASE_PX * brushScale(rung);
}

/** Soak power: 1 at the starter, +0.15 a rung, never above `POWER_CAP`. */
export function soakPowerFor(rung: number): number {
  return Math.min(POWER_CAP, 1 + POWER_PER_RUNG * Math.max(0, rung));
}
