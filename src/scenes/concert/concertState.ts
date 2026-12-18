/** The Concert's progress inside the save (pure: each function returns a new save and touches no storage). */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import { HELPER_LEVEL_MAX, PADLOCKS } from './concert.data';
import { openingState, seatsFor } from './concertRules';

/** A place's state as saved, read through the opening rule. */
export function placeState(save: SaveData, id: string): { seats: number; padlocks: number } {
  return openingState(id, save.concert?.[id]);
}

/** True when the place's bandleader is freed (all padlocks broken). */
export function isComplete(save: SaveData, id: string): boolean {
  return placeState(save, id).padlocks >= PADLOCKS;
}

/** Bandleaders freed across the journey. */
export function freedCount(save: SaveData): number {
  return MAP_PLACES.filter((p) => isComplete(save, p.id)).length;
}

/** Padlocks broken across the whole tour: the prize path counts these (each town holds three). */
export function padlocksBroken(save: SaveData): number {
  return MAP_PLACES.reduce((sum, p) => sum + placeState(save, p.id).padlocks, 0);
}

/** The place the player is in: the first not yet complete, or null once all twenty-five are. */
export function currentPlaceId(save: SaveData): string | null {
  return MAP_PLACES.find((p) => !isComplete(save, p.id))?.id ?? null;
}

function withPlace(save: SaveData, id: string, seats: number, padlocks: number): SaveData {
  const variants = save.concert?.[id]?.variants;
  const place = variants ? { seats, padlocks, variants } : { seats, padlocks };
  return { ...save, concert: { ...(save.concert ?? {}), [id]: place } };
}

/** One more musician on the place's stage (never past its seats). */
export function addSeat(save: SaveData, id: string): SaveData {
  const s = placeState(save, id);
  return withPlace(save, id, Math.min(seatsFor(id), s.seats + 1), s.padlocks);
}

/** The next padlock broken (never past three); the third seats the whole band. */
export function breakPadlock(save: SaveData, id: string): SaveData {
  const s = placeState(save, id);
  const padlocks = Math.min(PADLOCKS, s.padlocks + 1);
  const next = withPlace(save, id, padlocks >= PADLOCKS ? seatsFor(id) : s.seats, padlocks);
  // Freeing a place makes every freed bandleader throw faster, for nothing: no purchase.
  return s.padlocks < PADLOCKS && padlocks >= PADLOCKS ? levelUpHelpers(next) : next;
}

/** One more helper level, up to the cap. */
export function levelUpHelpers(save: SaveData): SaveData {
  return {
    ...save,
    concertHelperLevel: Math.min(HELPER_LEVEL_MAX, (save.concertHelperLevel ?? 0) + 1),
  };
}
