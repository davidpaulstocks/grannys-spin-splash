/**
 * What the results screen's one main button says and where it goes — pure, so
 * every case is unit-tested. The aim is to steer the player to stars still to
 * win, across the whole tour (`recommendedStop` in Progress.ts), rather than
 * replaying a gig that is finished.
 *
 *  - After a miss: TRY AGAIN, the same gig; unless that gig already has all
 *    three stars and the tour points somewhere else, when it goes there.
 *  - After a pass, when the next gig up the ladder is unplayed (or the next
 *    venue is the way on): NEXT GIG, as before.
 *  - Otherwise wherever the tour points: this gig again (TRY AGAIN), another
 *    gig here ("GIG 5"), or a gig in another world ("GARDEN · GIG 3", with a
 *    line saying how many stars open the next world and how many are to win
 *    there).
 *  - PLAY AGAIN only when there is not a star left to win anywhere.
 */

import { MAX_STARS_PER_GIG, type TourAdvice, type TourStop } from '../../systems/Progress';
import { elsewhereLine, starsStillLine } from '../../ui/gigLines';

export interface MainPlanInput {
  readonly passed: boolean;
  /** The gig just played. */
  readonly here: TourStop;
  /** Where the ladder leads after a pass (`nextStop`), or null. */
  readonly onward: TourStop | null;
  /** Best stars on each gig of the venue, now that this play is banked. */
  readonly stars: readonly number[];
  /** Where the tour says to play next (`tourAdvice`), or null when nothing is left to win anywhere. */
  readonly advice: TourAdvice | null;
  /** "The Marimba joins!" for the onward gig, or null. */
  readonly joins: string | null;
}

export interface MainPlan {
  /** The words on the button: a gig's number when it leads to a particular gig, else none. */
  readonly label: string;
  /** Play (on to a gig) or retry (the same gig again). */
  readonly icon: 'play' | 'retry';
  readonly target: TourStop;
  /** The line above the button (who joins, or the stars still to win), or null. */
  readonly line: string | null;
  /** Whether the small Retry icon is offered beside the main button (not when the main button already retries). */
  readonly showRetry: boolean;
}

/** The plan that follows the tour's advice: this gig again, another gig here, or a gig in another world. */
function followAdvice(here: TourStop, advice: TourAdvice): MainPlan {
  const { stop } = advice;
  if (stop.venueId !== here.venueId) {
    return {
      label: `${stop.gig + 1}`,
      icon: 'play',
      target: stop,
      line: elsewhereLine(advice.venueName, advice.best, advice.locked),
      showRetry: true,
    };
  }
  const line = starsStillLine(stop.gig, advice.best);
  if (stop.gig === here.gig) {
    return { label: '', icon: 'retry', target: here, line, showRetry: false };
  }
  return { label: `${stop.gig + 1}`, icon: 'play', target: stop, line, showRetry: true };
}

/** The label, destination and line for the results screen's main button. */
export function planMain(input: MainPlanInput): MainPlan {
  const { here, onward, stars, advice } = input;
  const sameGig =
    advice !== null && advice.stop.venueId === here.venueId && advice.stop.gig === here.gig;
  if (!input.passed) {
    const nothingToWinHere = (stars[here.gig] ?? 0) >= MAX_STARS_PER_GIG;
    if (nothingToWinHere && advice && !sameGig) return followAdvice(here, advice);
    return { label: '', icon: 'retry', target: here, line: null, showRetry: false };
  }

  const otherVenue = onward !== null && onward.venueId !== here.venueId;
  if (onward && (otherVenue || (stars[onward.gig] ?? 0) === 0)) {
    return { label: '', icon: 'play', target: onward, line: input.joins, showRetry: true };
  }
  if (advice) return followAdvice(here, advice);
  return { label: '', icon: 'retry', target: here, line: null, showRetry: false };
}
