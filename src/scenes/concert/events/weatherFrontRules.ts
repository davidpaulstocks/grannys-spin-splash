/** Pure rules for a weather front's life: its scales, its fade and the rain's motion. */

import {
  FRONT_FADE_IN_MS,
  FRONT_FADE_OUT_MS,
  FRONT_SCALES,
  RAIN_SPEED,
  RAIN_SPEED_SPREAD,
  RAIN_STREAKS,
  RAIN_STREAKS_LOW,
  type WeatherScales,
} from './weatherFront.data';
import type { WeatherKind } from './weather.data';

/** No change to the band. */
export const NO_WEATHER: WeatherScales = { fill: 1, wind: 1, coin: 1 };

/** What the band feels under `kind` (or clear skies when null). */
export function scalesFor(kind: WeatherKind | null): WeatherScales {
  return kind ? FRONT_SCALES[kind] : NO_WEATHER;
}

/** How strong a front looks, 0 to 1: it fades in, holds and fades out over its length. */
export function frontEnvelope(elapsedMs: number, lengthMs: number): number {
  if (elapsedMs <= 0 || elapsedMs >= lengthMs) return 0;
  const rise = Math.min(1, elapsedMs / FRONT_FADE_IN_MS);
  const fall = Math.min(1, (lengthMs - elapsedMs) / FRONT_FADE_OUT_MS);
  return Math.max(0, Math.min(rise, fall));
}

/** How many rain streaks to keep on screen. */
export function streakCount(lowPower: boolean): number {
  return lowPower ? RAIN_STREAKS_LOW : RAIN_STREAKS;
}

/** A streak's fall speed, px a second, from a [0, 1) draw. */
export function streakSpeed(draw: number): number {
  return RAIN_SPEED * (1 - RAIN_SPEED_SPREAD + 2 * RAIN_SPEED_SPREAD * draw);
}

/** A streak after `deltaMs`: it falls, and when it passes `bottom` it starts again at `top`. */
export function stepStreak(
  y: number,
  speed: number,
  deltaMs: number,
  top: number,
  bottom: number,
): number {
  const next = y + (speed * deltaMs) / 1000;
  return next > bottom ? top - ((next - bottom) % Math.max(1, bottom - top)) : next;
}
