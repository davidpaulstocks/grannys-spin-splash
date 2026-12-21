/** Pure rules of the Colour-In Tour's session: when stillness is reported and what a phone turn carries. */

import { STILL_MARKS } from '../../systems/funnelRestore';
import type { RestoreRun } from './restore.types';

/** A newly reached stillness mark, in seconds. */
export type StillMark = (typeof STILL_MARKS)[number];

const MS_PER_SECOND = 1000;

/**
 * The still marks (15, 30 s) that `stillMs` has newly reached and `reported` does not hold yet.
 * Moving again (`stillMs` under a second) forgets them so a later quiet spell is reported afresh.
 */
export function stillMarksDue(stillMs: number, reported: Set<StillMark>): StillMark[] {
  if (stillMs < MS_PER_SECOND) {
    reported.clear();
    return [];
  }
  const due = STILL_MARKS.filter((m) => stillMs >= m * MS_PER_SECOND && !reported.has(m));
  due.forEach((m) => reported.add(m));
  return due;
}

/** How long the player has done nothing: the time since water last soaked or any input, ms (0 before play begins). */
export function stillnessMs(run: RestoreRun, now: number): number {
  if (!run.started) return 0;
  return Math.max(0, now - Math.max(run.lastSoakAt, run.lastInputAt));
}

/** What a restart for a turned phone carries: the visit is a continuation, and play carries on if it was on. */
export interface TurnSnapshot {
  readonly placeId: string;
  readonly started: boolean;
  readonly wasLive: boolean;
}

/** The snapshot to carry when the screen turned, else null (a bus, a shutdown or a plain leave carries nothing). */
export function turnSnapshotOf(run: RestoreRun, turned: boolean): TurnSnapshot | null {
  if (!turned || run.leaving) return null;
  return { placeId: run.placeId, started: run.started, wasLive: run.live || run.wasLive };
}
