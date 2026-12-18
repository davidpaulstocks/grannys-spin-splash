/** The save as the map would read it (pure): the Concert keeps its progress apart from the map's stars, so every freed place is shown as three stars. */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { MAX_SHOW_STARS } from '../../../systems/Journey';
import type { SaveData } from '../../../types/save';
import { isComplete } from '../concertState';

/** `save` with the map's stars set from the Concert: a complete place has all three, so the map draws it restored and opens the next. */
export function mapSaveFor(save: SaveData): SaveData {
  const showStars = { ...save.showStars };
  for (const place of MAP_PLACES) {
    if (isComplete(save, place.id)) showStars[place.id] = MAX_SHOW_STARS;
  }
  return { ...save, showStars };
}
