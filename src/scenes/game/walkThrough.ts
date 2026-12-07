/**
 * Straight on to the next gig (2026-12-07). Poki's guide: "Keep gameplay continuous." In four
 * batches of playtests the results screen was where players stopped: several left within two
 * seconds of it after a three-star gig. So a gig that was passed no longer ends on that screen.
 * The Big Finish has already shown the stars on the wall; any blaster that was earned is handed
 * over, and the next gig begins at once, with the new blaster announced on the wall.
 *
 * The results screen still comes after a gig that was failed (to try again) and at the end of a
 * venue. When the stars open a new world, play goes straight into it; a granny who joins is found
 * on Home, wearing her NEW badge.
 */

import { WORLD_DEFS } from '../../entities/world/world.data';
import { nextStop, venueJustOpened, type TourStop } from '../../systems/Progress';
import type { GigResultData } from '../../types/sceneData';
import type { SaveData } from '../../types/save';

/** Where play goes straight on to, and the name of a world that has just opened (it is shouted on the wall). */
export interface WalkThrough {
  readonly stop: TourStop;
  readonly newWorld?: string;
}

/** Where to walk straight on to after `result`, or null when the results screen should show. */
export function walkThroughStop(result: GigResultData, save: SaveData): WalkThrough | null {
  if (result.stars <= 0) return null;
  // The stars just opened a world: go there. A new place, a new band and new visitors are the
  // strongest "something new" the game has, and the fifth playtest's best player left on the
  // screen that only announced it.
  const opened = venueJustOpened(save, WORLD_DEFS, result.newStars);
  if (opened) return { stop: { venueId: opened.id, gig: 0 }, newWorld: opened.name };
  const onward = nextStop(save, WORLD_DEFS, result.worldId, result.gig);
  return onward && onward.venueId === result.worldId ? { stop: onward } : null;
}
