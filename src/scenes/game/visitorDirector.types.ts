/** The two seams the Show plugs into the visitor director: who pays, and who decides when a visitor comes. */

import type { ScheduleContext } from '../../entities/visitor/visitorSchedule';
import type { VisitorId } from '../../entities/visitor/visitor.types';
import type { Groove } from '../../systems/Groove';
import type { RewardLoop } from './RewardLoop';

/** What the director needs from whatever pays and scores: a gig's reward loop, or the Show's pay clock. */
export type VisitorRewards = Pick<RewardLoop, 'steal' | 'payBurst' | 'onSpinnerStateChange'> & {
  readonly groove: Pick<Groove, 'jackpot'>;
};

/** Decides when a visitor comes: a gig's timetable by default, the Show's own when one is given. */
export interface VisitorScheduler {
  /** Advances the clock and returns who should start now, or null. */
  update(deltaMs: number, ctx: ScheduleContext): VisitorId | null;
  /** A visit that could not happen asks to try again soon. */
  retrySoon(): void;
}
