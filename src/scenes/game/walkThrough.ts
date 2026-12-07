/**
 * Straight on to the next gig (2026-12-07). Poki's guide: "Keep gameplay continuous." In four
 * batches of playtests the results screen was where players stopped: several left within two
 * seconds of it after a three-star gig. So a gig that was passed no longer ends on that screen.
 * The Big Finish has already shown the stars on the wall; any blaster that was earned is handed
 * over, and the next gig begins at once, with the new blaster announced on the wall.
 *
 * The results screen still comes after a gig that was failed (to try again), at the end of a
 * venue, when the stars just opened a new world, and when a granny has joined: the moments with
 * something to choose.
 */

import { WORLD_DEFS } from '../../entities/world/world.data';
import { nextStop, venueJustOpened, type TourStop } from '../../systems/Progress';
import type { GigResultData } from '../../types/sceneData';
import type { SaveData } from '../../types/save';

/** The gig to walk straight into after `result`, or null when the results screen should show. */
export function walkThroughStop(result: GigResultData, save: SaveData): TourStop | null {
  if (result.stars <= 0) return null;
  if ((result.joinedGrannies ?? []).length > 0) return null;
  if (venueJustOpened(save, WORLD_DEFS, result.newStars)) return null;
  const onward = nextStop(save, WORLD_DEFS, result.worldId, result.gig);
  return onward && onward.venueId === result.worldId ? onward : null;
}
