/** The "freed!" wrap-up's rules (pure, unit-tested): which place comes next, and how the gold tally counts up. */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { wheelOn } from '../wheel/wheelArm';
import { wheelNextWorld } from '../wheel/wheelFlow';

/** The place after `placeId` on the journey, or null at the last one (or for an id off the journey). */
export function nextPlaceId(placeId: string): string | null {
  // Under the wheel the next world is chosen once, here, and kept in the save (`wheel/`).
  if (wheelOn() && MAP_PLACES.some((p) => p.id === placeId)) return wheelNextWorld(placeId);
  const i = MAP_PLACES.findIndex((p) => p.id === placeId);
  return i < 0 ? null : (MAP_PLACES[i + 1]?.id ?? null);
}

export const FREED = {
  /** The whole beat, ms, and when the tally starts and ends counting, and when the next place swells in. */
  totalMs: 4600,
  tallyFromMs: 700,
  tallyToMs: 2000,
  nextAtMs: 2200,
  /** The freed creature's height on screen, landscape and upright, px. */
  creaturePx: { landscape: 250, portrait: 220 },
} as const;

/** The tally shown `tMs` into the beat. */
export function tallyAt(total: number, tMs: number): number {
  const k = Math.min(
    1,
    Math.max(0, (tMs - FREED.tallyFromMs) / (FREED.tallyToMs - FREED.tallyFromMs)),
  );
  return Math.round(total * (1 - (1 - k) * (1 - k)));
}
