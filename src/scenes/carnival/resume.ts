/**
 * Where the Carnival picks up: a world freed is kept in the save (all three padlocks, so the
 * journey's `isPassed` and `nextPlace` agree with it), and the next launch starts at the first world
 * not yet freed with its cold open, never back at the Garden. A first launch is the Garden and the
 * teaching hand. A `?place=` in a test link wins.
 */

import { nextPlace, recordShow } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import type { SaveData } from '../../types/save';

/** The stars a freed world is kept at (all of its padlocks). */
export const FREED_STARS = 3;

/** The world a launch starts in (pure over the save): the one to play next, the Garden for a fresh save or a finished journey. */
export function resumePlace(save: SaveData): string {
  return nextPlace(save) ?? 'garden';
}

/** Whether the launch is the player's first ever (no world freed): it gets the teaching hand and the Garden. */
export function isFirstLaunch(save: SaveData): boolean {
  return !Object.values(save.showStars).some((n) => n > 0);
}

/** Keeps a freed world in the save (coins are score only, so the bank is untouched). */
export function keepFreed(placeId: string): void {
  saveManager.save(recordShow(saveManager.load(), placeId, FREED_STARS, 0).save);
}
