/**
 * Which of three states a place on the map is in (pure, unit-tested), so nothing can be confused:
 * DONE (restored: in colour, a tick and the stars it earned), NEXT (the one place the player is
 * steered to: the gold ring, the arrow, the trail) and LATER (everything beyond:
 * a pencil sketch with a padlock and no stars). A place is open once the one before it has been
 * passed (`isPassed`: one star in the first two places, all three after). The next place shows the
 * stars its tries have earned so far.
 */

import { isFreed, isPassed, isPlaceOpen, placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';

/** The state of a place: restored, the next to play, or a sketch for later. */
export type PlaceLook = 'done' | 'next' | 'later';

/** What an advance still to play changes: the place just restored is shown as waiting and the one it opens as still later. */
export interface PlaceOverrides {
  readonly restoredId?: string | undefined;
  readonly openedId?: string | undefined;
}

/** The stars a place shows now (a place just restored shows none until its reveal lands them). */
export function starsShown(save: SaveData, id: string, o: PlaceOverrides = {}): number {
  return id === o.restoredId ? 0 : placeStars(save, id);
}

/** The state of one place. */
export function placeLookFor(save: SaveData, id: string, o: PlaceOverrides = {}): PlaceLook {
  if (!isPlaceOpen(save, id) || id === o.openedId) return 'later';
  return isPassed(save, id) && id !== o.restoredId ? 'done' : 'next';
}

/** The mark on a done place: 'caged-open' when it is passed but its bandleader is still in the cage (fewer than three stars). */
export type PlaceMark = 'caged-open' | null;

/** Whether a passed place still holds a caged bandleader: it is marked so the map can say "one left to free here". */
export function placeMarkFor(save: SaveData, id: string, o: PlaceOverrides = {}): PlaceMark {
  if (placeLookFor(save, id, o) !== 'done' || id === o.restoredId) return null;
  return isFreed(save, id) ? null : 'caged-open';
}

/** Whether a place in this state wears a star pill: a passed place, and the next place when a try there has already earned stars. */
export function wearsStars(look: PlaceLook, stars = 0): boolean {
  return look === 'done' || (look === 'next' && stars > 0);
}

/** Whether a place in this state wears a padlock. */
export function wearsPadlock(look: PlaceLook): boolean {
  return look === 'later';
}
