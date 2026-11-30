/**
 * Short words about one gig's stars — pure, so the sums and plurals are tested.
 */

import { GIGS_PER_VENUE } from '../entities/world/gigs.data';
import { MAX_STARS_PER_GIG } from '../systems/Progress';

/** "Gig 3 of 8", or "The Grand Concert" for the last gig. Zero-based `gig`. */
export function gigTitle(gig: number): string {
  return gig === GIGS_PER_VENUE - 1 ? 'The Grand Concert' : `Gig ${gig + 1} of ${GIGS_PER_VENUE}`;
}

/** "2 stars to win", "1 star to win", or "all 3 stars" once the gig is done. */
export function starsToWinLine(best: number): string {
  const left = Math.max(0, MAX_STARS_PER_GIG - best);
  if (left === 0) return `all ${MAX_STARS_PER_GIG} stars`;
  return `${left} ${left === 1 ? 'star' : 'stars'} to win`;
}

/** The line above the main results button when it leads to a gig with stars to win: "2 stars still to win in gig 5". Zero-based `gig`. */
export function starsStillLine(gig: number, best: number): string {
  const left = Math.max(1, MAX_STARS_PER_GIG - best);
  return `${left} ${left === 1 ? 'star' : 'stars'} still to win in gig ${gig + 1}`;
}

/** "GARDEN · GIG 3": the main button when it leads to a gig in another world. Zero-based `gig`. */
export function stopLabel(venueName: string, gig: number): string {
  return `${venueName.toUpperCase()} · GIG ${gig + 1}`;
}

/** "7 more stars open the Pirate Ship", "1 more star opens the Castle". */
export function opensLine(starsNeeded: number, lockedName: string): string {
  return starsNeeded === 1
    ? `1 more star opens the ${lockedName}`
    : `${starsNeeded} more stars open the ${lockedName}`;
}

/**
 * The line above the main button when it leads to another world: "7 more stars open the Pirate
 * Ship. 2 to win here." (here = the gig the button goes to), or, with every world open,
 * "2 stars still to win in the Garden".
 */
export function elsewhereLine(
  venueName: string,
  best: number,
  locked: { readonly name: string; readonly starsNeeded: number } | null,
): string {
  const left = Math.max(1, MAX_STARS_PER_GIG - best);
  if (locked) return `${opensLine(locked.starsNeeded, locked.name)}. ${left} to win here.`;
  return `${left} ${left === 1 ? 'star' : 'stars'} still to win in the ${venueName}`;
}
