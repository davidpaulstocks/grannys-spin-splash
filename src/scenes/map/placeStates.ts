/**
 * Which of three states a place on the map is in (pure, unit-tested), so nothing can be confused:
 * DONE (restored: in colour, a tick and the stars it earned), NEXT (the one place the player is
 * steered to: the gold ring, the arrow, the trail, no stars at all) and LATER (everything beyond:
 * a pencil sketch with a padlock and no stars). A place is open once the one before it has stars.
 */

import { isPlaceOpen, placeStars } from '../../systems/Journey';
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
  return starsShown(save, id, o) > 0 ? 'done' : 'next';
}

/** Whether a place in this state wears a star pill (only a restored place does). */
export function wearsStars(look: PlaceLook): boolean {
  return look === 'done';
}

/** Whether a place in this state wears a padlock. */
export function wearsPadlock(look: PlaceLook): boolean {
  return look === 'later';
}
