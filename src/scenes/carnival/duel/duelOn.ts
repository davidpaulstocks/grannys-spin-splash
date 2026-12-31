/**
 * Whether this session's boss fights are duels, cached for the page: the kill switch, then `?duel=0` and
 * `?arm=duel:on|off` where test links work, then the dealt arm (`DUEL_DEALT`) or `DUEL_ARM` for everyone.
 * Outside a browser (unit tests) it is off unless a test sets it.
 */

import { armOf, forcedArms } from '../../../systems/experiments';
import { DUEL_EXPERIMENT } from '../../../systems/experiments.data';
import { featureOn } from '../../../systems/featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { DUEL_ARM, DUEL_DEALT, DUEL_ON, DUEL_PARAM } from './duel.data';

export interface DuelArmIn {
  readonly search: string;
  readonly links: boolean;
  /** The kill switch. */
  readonly on: boolean;
  /** The dealt arm, or null when none is dealt. */
  dealt(): string | null;
}

/** The rule, pure over its inputs. */
export function duelArmFor(a: DuelArmIn): 'on' | 'off' {
  if (!featureOn(DUEL_PARAM, a.on, a.search, a.links)) return 'off';
  const forced = a.links ? forcedArms(a.search, [DUEL_EXPERIMENT])[DUEL_EXPERIMENT.name] : null;
  return (forced ?? a.dealt() ?? DUEL_ARM) === 'on' ? 'on' : 'off';
}

let arm: 'on' | 'off' | null = null;

export function duelOn(): boolean {
  if (arm) return arm === 'on';
  const hasPage = typeof document !== 'undefined' && !/jsdom/i.test(navigator.userAgent);
  arm = duelArmFor({
    search: pageSearch(),
    links: TEST_LINKS_ENABLED,
    on: DUEL_ON && hasPage,
    dealt: () => (DUEL_DEALT ? armOf(DUEL_EXPERIMENT) : null),
  });
  return arm === 'on';
}

/** Sets the session's arm (tests and debug hooks only); null reads it again. */
export function setDuelArm(a: 'on' | 'off' | null): void {
  arm = a;
}
