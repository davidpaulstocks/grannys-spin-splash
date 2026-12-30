/** The near floor as pure rules (unit-tested): how deep the nearest creature may be, and the lanes that keep to it. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import type { Bounds } from '../behaviours';
import { lawnY, type Lawn } from '../depthfire/depthFireRules';
import { NEAR_FLOOR_ON, NEAR_FLOOR_PARAM, NEAR_FLOOR_SHARE } from './nearFloor.data';

/** The share in force for a page: 0 when the switch is off (or `?nearfloor=0` where test links work). */
export function nearFloorFor(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = NEAR_FLOOR_ON,
): number {
  if (!on) return 0;
  return links && new URLSearchParams(search).get(NEAR_FLOOR_PARAM) === '0' ? 0 : NEAR_FLOOR_SHARE;
}

let cached: number | null = null;

/** The share in force on this page (read once). */
export function nearFloor(): number {
  cached ??= nearFloorFor();
  return cached;
}

let lawnNow: (() => Lawn | null) | null = null;

/** The place's lawn, set while one is being played (a place with no lawn has no floor); null to clear. */
export function setFloorLawn(fn: (() => Lawn | null) | null): void {
  lawnNow = fn;
}

/** The lawn now, or null. */
export const floorLawn = (): Lawn | null => lawnNow?.() ?? null;

/**
 * Lanes `b` with their near edge lifted to `share` of the way up the lawn (0 its near edge, 1 the fence's foot):
 * creatures move above it; `enter` keeps the old edge, where those that fly up from below come on.
 */
export function raiseFloor(b: Bounds, share: number, lawn: Lawn | null): Bounds {
  if (share <= 0 || !lawn) return b;
  const bottom = Math.min(b.bottom, Math.max(b.top + 40, lawnY(share, lawn)));
  return { ...b, bottom, enter: b.enter ?? b.bottom };
}
