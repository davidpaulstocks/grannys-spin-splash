/**
 * Where Granny stands when the map opens (pure, unit-tested): at the place a show just ended at,
 * else at the place she is steered to next, else where she last played.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { isPlaceOpen, nextPlace } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { MapSceneData } from '../../types/sceneData';

/** The id of the place Granny starts beside. */
export function startPlaceId(save: SaveData, data: MapSceneData): string {
  const first = MAP_PLACES[0]?.id ?? '';
  const lastPlayed = MAP_PLACES.some(
    (p) => p.id === save.selectedWorldId && isPlaceOpen(save, p.id),
  )
    ? save.selectedWorldId
    : first;
  return data.restoredId ?? data.playedId ?? nextPlace(save) ?? lastPlayed;
}
