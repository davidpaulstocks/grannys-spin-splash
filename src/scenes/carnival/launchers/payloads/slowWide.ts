/**
 * Slow engines hit wide (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3) as pure rules: a
 * launcher whose engine's beat is over `SLOW_BEAT_MS` and whose payload is not already an area one
 * gets a splash of at least `SLOW_SPLASH_PX` on its landing, grown by the stage and POWER as the bomb's
 * is, so pops a second never fall as the ladder climbs. The set is derived from the catalogue (no ids
 * listed); unit-tested in `tests/unit/paySlowWide.test.ts`.
 */

import { ENGINES } from '../engine.data';
import type { LauncherRow, PayloadId } from '../catalog.types';
import {
  AREA_ONCE_BUILT,
  AREA_PAYLOADS,
  SLOW_BEAT_MS,
  SLOW_SPLASH_PX,
  SURE_ONCE_BUILT,
} from './payload.data';

/** Whether payload `p` hits an area: the six always, the six still to come only once built. */
export function isAreaPayload(p: PayloadId, built: readonly string[]): boolean {
  return AREA_PAYLOADS.includes(p) || (AREA_ONCE_BUILT.includes(p) && built.includes(p));
}

/** Whether a launcher's engine is slow: its beat is over `SLOW_BEAT_MS`. */
export function slowEngine(row: Pick<LauncherRow, 'engine'>): boolean {
  return ENGINES[row.engine].beatMs > SLOW_BEAT_MS;
}

/**
 * Whether launcher `row` hits wide: a slow engine with a payload that is not an area one (nor, once
 * built, a seeker or a boomerang, which need no splash: `SURE_ONCE_BUILT`).
 */
export function hitsWide(
  row: Pick<LauncherRow, 'engine' | 'payload'>,
  built: readonly string[],
): boolean {
  const sure = SURE_ONCE_BUILT.includes(row.payload) && built.includes(row.payload);
  return slowEngine(row) && !isAreaPayload(row.payload, built) && !sure;
}

/** The least splash a launcher that hits wide gets, px: `SLOW_SPLASH_PX` grown by `grow`, capped at `cap`. */
export function slowSplashFloor(grow: number, cap: number): number {
  return Math.min(cap, Math.round(SLOW_SPLASH_PX * grow));
}
