/**
 * What blaster a place asks for, and what holding more or less of it does to a show (pure,
 * unit-tested). The owner, 2026-12-08: there are far more blasters than places, so each place is a
 * short climb of several rungs of the ladder, and a hard place is won by failing, buying and
 * coming back stronger. A place has a STRIDE, the number of new rungs it asks for; the expected
 * rung of a place is the running total of the strides. The star fills slower the further short of
 * that rung the player's best blaster is, and faster the further above it.
 */

import { GUN_LADDER } from '../entities/gun/gun.data';
import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import type { SaveData } from '../types/save';

/**
 * How many new rungs a place asks for, by position on the journey. The owner, 2026-12-09: with a
 * place now ONE show, 80 blasters over 25 places felt abundant, so a place asks for one new
 * blaster (a first pass climbs the ladder's first 25 rungs and the other 53 are prizes beyond it).
 */
export const STRIDE_BANDS: readonly { readonly through: number; readonly stride: number }[] = [
  { through: 24, stride: 1 },
];

/** The star's fill with the previous place's blaster or weaker, with a place's own expected one, and its ceiling. */
export const WEAK_FILL = 0.55;
export const STRONG_FILL = 1.3;
/** Each rung above the expected one adds this to the fill (up to STRONG_FILL). */
export const STRONG_STEP = 0.08;

/** How many rungs the place at journey position `placeIndex` asks for. */
export function strideOf(placeIndex: number): number {
  const band = STRIDE_BANDS.find((b) => placeIndex <= b.through);
  return band?.stride ?? STRIDE_BANDS[STRIDE_BANDS.length - 1]?.stride ?? 1;
}

/** The ladder index (0-based) of the blaster the place at `placeIndex` expects: place 0 the starter, then the running total of the strides. */
export function expectedIndex(placeIndex: number): number {
  let total = 0;
  for (let i = 1; i <= placeIndex; i++) total += strideOf(i);
  return total;
}

/** The ladder index of the best (highest) blaster the save owns; 0 when it owns none. */
export function bestOwnedIndex(save: SaveData): number {
  let best = 0;
  GUN_LADDER.forEach((gun, index) => {
    if (save.unlockedGuns.includes(gun.id)) best = Math.max(best, index);
  });
  return best;
}

/** How many rungs short of the place's expected blaster `ownedIndex` is (0 when it has it, negative above it). */
export function deficit(ownedIndex: number, placeIndex: number): number {
  return expectedIndex(placeIndex) - ownedIndex;
}

/**
 * The star's fill scale at the place for a player whose best blaster is `ownedIndex`: WEAK_FILL
 * with the previous place's expected blaster or weaker, 1 with this place's, linear between by
 * rungs bought, and STRONG_STEP more for each rung above, up to STRONG_FILL.
 */
export function blasterFill(ownedIndex: number, placeIndex: number): number {
  const short = deficit(ownedIndex, placeIndex);
  if (short <= 0) return Math.min(STRONG_FILL, 1 - short * STRONG_STEP);
  const stride = strideOf(placeIndex);
  if (short >= stride) return WEAK_FILL;
  return 1 - (1 - WEAK_FILL) * (short / stride);
}

/** What the map's power readout shows for a place: its rungs to climb, how many the player has bought of them, and whether that is enough. */
export interface PowerNeed {
  readonly stride: number;
  /** Rungs of this place's climb the player holds, 0 to stride. */
  readonly have: number;
  readonly enough: boolean;
}

/** The place's power need against a player's best blaster. */
export function powerNeed(ownedIndex: number, placeIndex: number): PowerNeed {
  const stride = strideOf(placeIndex);
  const short = Math.max(0, deficit(ownedIndex, placeIndex));
  return { stride, have: Math.max(0, stride - short), enough: short === 0 };
}

/** The journey position of a place, or -1 for a show that is not on the map (the Grand Finale). */
export function placeIndexOf(worldId: string): number {
  return MAP_PLACES.findIndex((place) => place.id === worldId);
}

/** The star's fill scale for the show of `worldId` with this save's best blaster; 1 where the place is not on the journey. */
export function blasterFillFor(save: SaveData, worldId: string): number {
  const index = placeIndexOf(worldId);
  return index < 0 ? 1 : blasterFill(bestOwnedIndex(save), index);
}
