/** The shape of the heat at the screen's edges (pure): it builds to a peak, holds and falls away. */

export interface HeatSwell {
  /** How strong the glow gets, 0 to 1. */
  readonly peak: number;
  /** Ms to build, to hold and to fall away. */
  readonly riseMs: number;
  readonly holdMs: number;
  readonly fallMs: number;
}

/** The build's curve: slow at first, then quickly hotter. */
export const HEAT_CURVE = 1.6;

/**
 * The glow pulses faster as it builds, from `from` to `to` Hz: never more than three swells a second
 * (the photosensitivity limit the red edge keeps, `FLASH.maxPerSecond`; it was up to five).
 */
export const HEAT_PULSE_HZ = { from: 1.8, to: 3 } as const;

/** The glow's level (0 to peak) `ms` into a swell. */
export function heatLevel(a: HeatSwell, ms: number): number {
  if (ms < 0) return 0;
  if (ms < a.riseMs) return a.peak * Math.pow(ms / a.riseMs, HEAT_CURVE);
  if (ms < a.riseMs + a.holdMs) return a.peak;
  const k = (ms - a.riseMs - a.holdMs) / Math.max(1, a.fallMs);
  return k >= 1 ? 0 : a.peak * (1 - k) * (1 - k);
}

/** How far into a swell of `a` the glow is already at `level` (so a new swell carries on from a glow that is showing). */
export function heatStartMs(a: HeatSwell, level: number): number {
  return level <= 0 ? 0 : a.riseMs * Math.pow(Math.min(1, level / a.peak), 1 / HEAT_CURVE);
}
