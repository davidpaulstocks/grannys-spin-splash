/**
 * The stage of a world: how many worlds this player has freed (the number the difficulty readers
 * used to take from the world's place on the map). With the wheel off it is exactly that place, so
 * every number is unchanged; with it on, worlds come in any order and difficulty follows the player,
 * not the map: Space as the second world is played at the second world's numbers. Pure over a lap's
 * done list in `stageFrom`; `stageOf` reads the save.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { saveManager } from '../../../systems/SaveManager';
import type { SaveData } from '../../../types/save';
import { WHEELS_WORLDS } from './wheel.data';
import { wheelOn } from './wheelArm';

/** The worlds freed in the lap the save is in. Lap 0 reads what is freed (album or three show stars); later laps read `wheelDone`. */
export function doneIds(save: SaveData): Set<string> {
  if ((save.wheelLap ?? 0) > 0) return new Set(save.wheelDone ?? []);
  return new Set(
    MAP_PLACES.filter(
      (p) => (save.carnivalFreed?.[p.id] ?? 0) > 0 || (save.showStars[p.id] ?? 0) >= 3,
    ).map((p) => p.id),
  );
}

/** The stage of `placeId` for a lap and its done list: whole laps behind, then worlds done other than this one. */
export function stageFrom(lap: number, done: ReadonlySet<string>, placeId: string): number {
  return lap * WHEELS_WORLDS + done.size - (done.has(placeId) ? 1 : 0);
}

/** The place's position on the map (-1 off the map); what the stage is with the wheel off. */
export function mapIndexOf(placeId: string): number {
  return MAP_PLACES.findIndex((p) => p.id === placeId);
}

/** The stage of a world as the difficulty readers want it: its map index with the wheel off, worlds freed with it on (-1 for an id off the map). */
export function stageOf(placeId: string): number {
  const index = mapIndexOf(placeId);
  if (index < 0 || !wheelOn()) return index;
  const save = saveManager.load();
  return stageFrom(save.wheelLap ?? 0, doneIds(save), placeId);
}
