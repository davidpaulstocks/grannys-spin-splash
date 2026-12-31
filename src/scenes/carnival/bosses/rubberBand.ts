/** The boss's rubber band as pure rules (unit-tested; numbers in `rubberBand.data.ts`). */

import { activeDuel } from '../duel/duelSeam';
import { WINDOW } from '../duel/window/window.data';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { BAND_ROWS, FLOOR_ONCE_MS, type BandRow } from './rubberBand.data';

/** The band's row for world number `world` (1-based). */
export function bandFor(world: number): BandRow {
  return BAND_ROWS.find((r) => world <= r.upTo) ?? (BAND_ROWS[BAND_ROWS.length - 1] as BandRow);
}

/** How many times a hit is multiplied `ageMs` into the fight in world `world` (1 before the band starts). */
export function bandMultiplier(world: number, ageMs: number): number {
  const r = bandFor(world);
  if (!(ageMs > r.startMs)) return 1;
  return 1 + (ageMs - r.startMs) / Math.max(1, r.rampMs);
}

/** The least a landed throw takes off a boss of `maxHp` in world `world` (0: no floor). */
export function bandFloor(world: number, maxHp: number): number {
  const n = bandFor(world).hitsToBeat;
  return n > 0 ? maxHp / n : 0;
}

/**
 * What a hit of `raw` damage does `ageMs` into the fight against a boss of `maxHp` in world `world`:
 * at least the floor (when `floorOk`, once a throw), then the age multiplier. A hit that did nothing
 * (a deflected lob) stays nothing.
 */
export function bandedDamage(
  raw: number,
  ageMs: number,
  maxHp: number,
  world: number,
  floorOk = true,
): number {
  if (!(raw > 0)) return 0;
  const floored = floorOk ? Math.max(raw, bandFloor(world, maxHp)) : raw;
  return floored * bandMultiplier(world, ageMs);
}

/** Whether a hit at `ageMs` may take the floor when the last floored hit was at `lastMs` (-Infinity: none yet). */
export function floorDue(ageMs: number, lastMs: number): boolean {
  return ageMs - lastMs >= FLOOR_ONCE_MS || ageMs < lastMs;
}

/** How long the boss of `placeId` waits before he gives up and leaves, ms (Infinity: never). */
export function patienceMs(placeId: string): number {
  const own = bandFor(worldNumber(placeId)).patienceMs;
  return activeDuel() ? Math.max(own, WINDOW.patienceMs) : own;
}
