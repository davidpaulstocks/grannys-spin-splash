/**
 * Grannies join the band at total-star milestones (20, 40, 70, 100 for the painted ones): stars are a
 * rating and are never spent, so a granny is never bought. Pure functions over `SaveData`, so the rules
 * are unit-tested without a scene or storage. A granny counts as joined when the save already lists her
 * (an old save that bought Punk Granny with coins keeps her) or when the player's stars have reached her
 * milestone; `joinGrannies` writes the milestone ones into the save and says who just arrived. Also here:
 * who Home's NEW badge is for, and whether choosing a granny plays her entrance (once each).
 */

import { GRANNY_DEFS } from '../entities/granny/granny.data';
import type { GrannyDef } from '../entities/granny/granny.types';
import type { SaveData } from '../types/save';
import { totalStars } from './Progress';

let byPrizePath = false;

/**
 * In the Concert a granny joins only through her prize on the prize path (`prizePath.ts`): star
 * milestones are ignored there. Set once at boot from whether the Concert is the game.
 */
export function setGrannyJoinByPath(on: boolean): void {
  byPrizePath = on;
}

/** True in the Concert, where a granny joins only through her prize (no star counts are shown). */
export function grannyJoinsByPath(): boolean {
  return byPrizePath;
}

/** True once she is owned or the player's stars have reached her milestone (in the Concert: owned, or a starter). */
export function isGrannyJoined(save: SaveData, granny: GrannyDef): boolean {
  if (save.unlockedGrannies.includes(granny.id)) return true;
  return byPrizePath ? granny.starsToJoin === 0 : totalStars(save) >= granny.starsToJoin;
}

/** How many more stars before she joins; 0 once she has. */
export function starsUntilJoin(save: SaveData, granny: GrannyDef): number {
  return isGrannyJoined(save, granny) ? 0 : granny.starsToJoin - totalStars(save);
}

/** "Joins at 40 stars", the line a locked granny wears in the Shop. */
export function joinLine(granny: GrannyDef): string {
  return `Joins at ${granny.starsToJoin} stars`;
}

/** The save with every granny whose milestone has been reached recorded as owned, and the ones who are new. */
export function joinGrannies(save: SaveData): { save: SaveData; joined: readonly GrannyDef[] } {
  if (byPrizePath) return { save, joined: [] };
  const stars = totalStars(save);
  const joined = GRANNY_DEFS.filter(
    (g) => g.starsToJoin > 0 && stars >= g.starsToJoin && !save.unlockedGrannies.includes(g.id),
  );
  if (joined.length === 0) return { save, joined };
  return {
    save: { ...save, unlockedGrannies: [...save.unlockedGrannies, ...joined.map((g) => g.id)] },
    joined,
  };
}

/** The next granny still to join, in milestone order, or null when they all have. */
export function nextGrannyToJoin(save: SaveData): GrannyDef | null {
  return GRANNY_DEFS.find((g) => !isGrannyJoined(save, g)) ?? null;
}

/** "Nana Joy joins at 40 stars (you have 31)", the line under Granny on Home; null once every granny has joined. */
export function nextGrannyLine(save: SaveData): string | null {
  if (byPrizePath) return null;
  const next = nextGrannyToJoin(save);
  return next
    ? `${next.name} joins at ${next.starsToJoin} stars (you have ${totalStars(save)})`
    : null;
}

/** True while a granny who joined at a milestone has not yet been shown in Home's picker: Granny wears a NEW badge. */
export function hasGrannyNews(save: SaveData): boolean {
  return GRANNY_DEFS.some(
    (g) => g.starsToJoin > 0 && isGrannyJoined(save, g) && !save.grannySeen.includes(g.id),
  );
}

/** The save with every joined granny marked as shown (the picker has been opened). */
export function markGranniesSeen(save: SaveData): SaveData {
  const joined = GRANNY_DEFS.filter((g) => isGrannyJoined(save, g)).map((g) => g.id);
  const unseen = joined.filter((id) => !save.grannySeen.includes(id));
  return unseen.length === 0 ? save : { ...save, grannySeen: [...save.grannySeen, ...unseen] };
}

/**
 * True when choosing granny `id` should play her entrance: she has joined, she is not the one
 * already in use, and it has not played before. After that, choosing her is instant.
 */
export function needsEntrance(save: SaveData, id: string): boolean {
  const granny = GRANNY_DEFS.find((g) => g.id === id);
  if (!granny || !isGrannyJoined(save, granny)) return false;
  return id !== save.selectedGrannyId && !save.grannyMet.includes(id);
}

/** The save with granny `id`'s entrance recorded as played. */
export function markGrannyMet(save: SaveData, id: string): SaveData {
  return save.grannyMet.includes(id) ? save : { ...save, grannyMet: [...save.grannyMet, id] };
}
