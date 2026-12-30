/** When the big-fire hand plays (pure, unit-tested): a player throwing taps who has never charged, not holding a pull. */

import { featureOn } from '../../../systems/featureSwitch';
import { BIGFIRE, BIGFIRE_ON, BIGFIRE_PARAM } from './bigfire.data';

export const bigFireOn = (): boolean => featureOn(BIGFIRE_PARAM, BIGFIRE_ON);

/** What the rule reads each frame. */
export interface BigFireCtx {
  /** Ms of live play so far, and own throws made. */
  readonly playMs: number;
  readonly shots: number;
  /** Ms since the last throw. */
  readonly sinceThrowMs: number;
  /** A pull is held now, and ms since one last was (Infinity: never). */
  readonly holding: boolean;
  readonly sinceHoldMs: number;
  /** Charged blasts ever, showings so far, ms since the last showing ended (Infinity: none). */
  readonly blasts: number;
  readonly showings: number;
  readonly sinceShowingMs: number;
  /** The cold open, a boss or a win holds the stage. */
  readonly busy: boolean;
}

/** Whether the hand should be on screen now (a showing already under way is kept by the caller until its loops are done). */
export function bigFireWanted(c: BigFireCtx): boolean {
  if (c.blasts >= BIGFIRE.learnedAfter || c.showings >= BIGFIRE.showings || c.busy) return false;
  if (c.holding || c.sinceHoldMs < BIGFIRE.restAfterHoldMs) return false;
  if (c.playMs < BIGFIRE.startMs || c.shots < BIGFIRE.minShots) return false;
  if (c.sinceThrowMs > BIGFIRE.activeMs) return false;
  return c.showings === 0 || c.sinceShowingMs >= BIGFIRE.restBetweenMs;
}
