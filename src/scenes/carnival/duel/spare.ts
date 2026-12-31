/** Whose last heart a blow in a duel leaves alone (pure, unit-tested; package D5). */

import type { DuelState } from './duelRules';
import { LEARNT_THROWS } from './duelTiers.data';
import type { DuelPlan } from './ladder';

/** Whether a blow leaves her the last heart: for one who throws at him and is still learning to send his throws back, or for any who throws. */
export const sparesLast = (s: DuelState, plan: Pick<DuelPlan, 'spares'>): boolean =>
  s.engaged &&
  (plan.spares === 'always' || (plan.spares === 'learner' && s.sentBack < LEARNT_THROWS));
