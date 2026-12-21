/**
 * The map moment's pure rules: whether it is due, the zoom along the drive, the save the map is
 * drawn from (the places done are in colour, the rest in pencil) and which pictures it needs.
 */

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { MAX_SHOW_STARS } from '../../../systems/Journey';
import type { SaveData } from '../../../types/save';
import { donePlaceCount, isPlaceDone } from '../restoreState';
import { MAP_MOMENT_AFTER_PLACES, RIDERS, ZOOM } from './mapMoment.data';

/** What decides whether the moment is due as the bus leaves a place. */
export interface DueInput {
  /** The moment has been shown to this save already. */
  readonly seen: boolean;
  /** Places done, counting the one just finished. */
  readonly doneCount: number;
  /** There is a next place to drive to. */
  readonly hasNext: boolean;
}

/** True when the moment should play now: once per save, after the third place, with somewhere to go. */
export function mapMomentDue(input: DueInput): boolean {
  return !input.seen && input.hasNext && input.doneCount >= MAP_MOMENT_AFTER_PLACES;
}

/** Places done, counting `placeId` as done (the bus only leaves a finished place). */
export function doneCountWith(save: SaveData, placeId: string): number {
  return donePlaceCount(save) + (isPlaceDone(save, placeId) ? 0 : 1);
}

/** The inputs for the bus leaving `fromId` for `toId` (null after the last place) in `save`. */
export function dueInputFor(save: SaveData, fromId: string, toId: string | null): DueInput {
  return {
    seen: save.restoreMapSeen === true,
    doneCount: doneCountWith(save, fromId),
    hasNext: toId !== null,
  };
}

const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** The share of the usual zoom at drive progress `p`: 1 at the ends, `ZOOM.out` while the journey is shown. */
export function zoomAt(p: number): number {
  const out = smooth(p / ZOOM.outDone);
  const back = smooth((p - ZOOM.inFrom) / (ZOOM.inDone - ZOOM.inFrom));
  return 1 - (1 - ZOOM.out) * out * (1 - back);
}

/** `save` as the map reads it: every place done (and `fromId`, just finished) holds all three stars, so it is in colour and the next opens. */
export function momentSave(save: SaveData, fromId: string): SaveData {
  const showStars: Record<string, number> = {};
  for (const place of MAP_PLACES) {
    if (place.id === fromId || isPlaceDone(save, place.id)) showStars[place.id] = MAX_SHOW_STARS;
  }
  return { ...save, showStars };
}

/** The bandleaders riding the bus: the most recently freed places up to `fromId` (inclusive), oldest first, at most `RIDERS.max`. */
export function ridersFor(save: SaveData, fromId: string): readonly string[] {
  const upTo = MAP_PLACES.findIndex((p) => p.id === fromId);
  const ids = MAP_PLACES.slice(0, upTo + 1)
    .map((p) => p.id)
    .filter((id) => id === fromId || isPlaceDone(save, id))
    .filter((id) => bandleaderFor(id) !== undefined);
  return ids.slice(-RIDERS.max);
}
