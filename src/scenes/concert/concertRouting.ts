/** Where a launch and the map's play button go when the Concert is the game (pure, unit-tested). */

import { DEFAULT_WORLD_ID } from '../../entities/world/world.data';
import type { SaveData } from '../../types/save';
import { currentPlaceId } from './concertState';

export const CONCERT_SCENE = 'ConcertScene';
export const SHOW_SCENE = 'ShowScene';

/**
 * The place whose Concert a launch opens: the Garden on a first-ever launch, else the first place
 * not yet complete; null once all are (the map, with its Grand Finale button, is the way on).
 */
export function concertPlaceFor(save: SaveData): string | null {
  return save.hasPlayed ? currentPlaceId(save) : DEFAULT_WORLD_ID;
}

/** The scene a launch starts in when the Concert is on. */
export function concertBootScene(save: SaveData): { key: string; worldId: string | null } {
  const worldId = concertPlaceFor(save);
  return { key: worldId === null ? 'MapScene' : CONCERT_SCENE, worldId };
}

/** The scene that plays a place: the Concert when it is on, else the Show. */
export function playSceneKey(concert: boolean): string {
  return concert ? CONCERT_SCENE : SHOW_SCENE;
}
