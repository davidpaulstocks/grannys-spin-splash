/**
 * The journey: the player's progress across the map's twenty-five places (docs/DRY_SPELL_PLAN.md,
 * section 4). Pure functions over `SaveData`, so the rules for stars, restoring a place and
 * opening the road to the next can be unit-tested without a scene or storage.
 *
 * A show earns 0 to 3 stars (the acts completed). One star restores the place (colours it in).
 * A place is PASSED, and opens the place after it, by one star in the first two places, by two in
 * the next three and by all three (the bandleader freed) from the sixth on (owner, 2026-12-08: "It feels like you can't
 * fail"). The first place is always open.
 */

import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import type { SaveData } from '../types/save';
import { totalStars } from './Progress';

export const MAX_SHOW_STARS = 3;
/** The first this many places of the journey are passed by one star; the next ones by two; after them only all three stars pass a place. */
export const GENTLE_PLACES = 2;
export const TWO_STAR_PLACES = 5;

/** The stars a show must earn to pass the place at journey position `index`. */
export function starsToPass(index: number): number {
  if (index < GENTLE_PLACES) return 1;
  return index < TWO_STAR_PLACES ? 2 : MAX_SHOW_STARS;
}

/** True when a show's best of `stars` passes the place at `index` (the next place opens, the map moves on). */
export function passesPlace(index: number, stars: number): boolean {
  return stars >= starsToPass(index);
}

/** The best stars on a place's show, 0 to 3. */
export function placeStars(save: SaveData, id: string): number {
  return Math.min(MAX_SHOW_STARS, Math.max(0, save.showStars[id] ?? 0));
}

/** Every star held across the map. */
export function journeyStars(save: SaveData): number {
  return MAP_PLACES.reduce((sum, place) => sum + placeStars(save, place.id), 0);
}

/** True when the place has been passed: its best stars reach what its position asks, or it was opened by an older save's rule (`openedPlaces`). */
export function isPassed(save: SaveData, id: string): boolean {
  const index = MAP_PLACES.findIndex((place) => place.id === id);
  if (index < 0) return false;
  if (passesPlace(index, placeStars(save, id))) return true;
  const after = MAP_PLACES[index + 1];
  return after !== undefined && (save.openedPlaces ?? []).includes(after.id);
}

/** How many places have been passed. */
export function passedCount(save: SaveData): number {
  return MAP_PLACES.filter((place) => isPassed(save, place.id)).length;
}

/** How many places have been restored (one star or more). */
export function restoredCount(save: SaveData): number {
  return MAP_PLACES.filter((place) => placeStars(save, place.id) > 0).length;
}

/** Whether a place has been restored. */
export function isRestored(save: SaveData, id: string): boolean {
  return placeStars(save, id) > 0;
}

/** True when a place has all three stars: its bandleader is out of its cage for good. */
export function isFreed(save: SaveData, id: string): boolean {
  return placeStars(save, id) >= MAX_SHOW_STARS;
}

/** True when every place on the map has been passed: the Grand Finale is open. */
export function allRestored(save: SaveData): boolean {
  return passedCount(save) >= MAP_PLACES.length;
}

/** True when the Grand Finale's button should appear with its fanfare now: every place restored and the fanfare not yet played. */
export function finaleFanfareDue(save: SaveData): boolean {
  return allRestored(save) && !save.finaleSeen;
}

/** A place is open when it is the first, or the place before it has been passed. */
export function isPlaceOpen(save: SaveData, id: string): boolean {
  const index = MAP_PLACES.findIndex((place) => place.id === id);
  if (index < 0) return false;
  if (index === 0) return true;
  const before = MAP_PLACES[index - 1];
  return before !== undefined && isPassed(save, before.id);
}

/**
 * The place to play next: the first open place not yet passed (the frontier); if every open place
 * is passed, the open place with the fewest stars (the earliest of them); null when every place has three.
 */
export function nextPlace(save: SaveData): string | null {
  const open = MAP_PLACES.filter((place) => isPlaceOpen(save, place.id));
  const frontier = open.find((place) => !isPassed(save, place.id));
  if (frontier) return frontier.id;
  let best: string | null = null;
  let fewest = MAX_SHOW_STARS;
  for (const place of open) {
    const stars = placeStars(save, place.id);
    if (stars < fewest) {
      fewest = stars;
      best = place.id;
    }
  }
  return best;
}

/** The first place on the journey not yet passed, or null when every place has been passed: the mist lies just past it. */
export function firstUnrestored(save: SaveData): string | null {
  return MAP_PLACES.find((place) => !isPassed(save, place.id))?.id ?? null;
}

/** The place after `id` on the journey, or null at the end. */
export function placeAfter(id: string): string | null {
  const index = MAP_PLACES.findIndex((place) => place.id === id);
  return index < 0 ? null : (MAP_PLACES[index + 1]?.id ?? null);
}

/** True before any show has been won and before any gig has ever been played: the player's first show. */
export function isFirstShowEver(save: SaveData): boolean {
  const gigsPlayed = Object.values(save.gigBest).some((bests) => bests.some((best) => best > 0));
  return journeyStars(save) === 0 && totalStars(save) === 0 && !gigsPlayed;
}

/** What a finished show changed. */
export interface ShowRecord {
  readonly save: SaveData;
  /** Stars this show added over the place's best. */
  readonly newStars: number;
  /** True when the place went from no stars to one or more: it has just been restored. */
  readonly restored: boolean;
  /** True when this show has just passed the place for the first time (it was not passed before): the chest and the next place. */
  readonly passed: boolean;
  /** The place this show opened (the next on the map), or null. */
  readonly opened: string | null;
}

/** Banks a finished show: the best stars kept, the coins added to the bank. */
export function recordShow(save: SaveData, id: string, stars: number, coins: number): ShowRecord {
  const earned = Math.min(MAX_SHOW_STARS, Math.max(0, Math.floor(stars)));
  const before = placeStars(save, id);
  const wasPassed = isPassed(save, id);
  const best = Math.max(before, earned);
  const restored = before === 0 && best > 0;
  const index = MAP_PLACES.findIndex((place) => place.id === id);
  const passed = !wasPassed && passesPlace(index, best);
  const opened = passed ? placeAfter(id) : null;
  const next = {
    ...save,
    vault: save.vault + Math.max(0, coins),
    hasPlayed: true,
    // The map opens with Granny standing where she last played.
    selectedWorldId: id,
    showStars: { ...save.showStars, [id]: best },
    openedPlaces:
      opened && !(save.openedPlaces ?? []).includes(opened)
        ? [...(save.openedPlaces ?? []), opened]
        : (save.openedPlaces ?? []),
  };
  return { save: next, newStars: best - before, restored, passed, opened };
}
