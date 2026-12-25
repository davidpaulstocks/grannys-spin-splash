/** The RUSH arm of this session: dealt once, 50/50, held in a module variable (session-only, never saved). */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { forcedArms } from '../../../systems/experiments';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { RUSH_FACTOR, RUSH_ON } from './rush.data';
import { dealRush, resolveRushArm, type RushArm } from './rushRules';

const RUSH_DEF: ExperimentDef = { name: RUSH_FACTOR, arms: ['off', 'on'] };

let dealt: RushArm | null = null;

/** The session's arm (dealt on the first call). */
export function rushArm(): RushArm {
  if (dealt) return dealt;
  const search = TEST_LINKS_ENABLED ? pageSearch() : '';
  const forced = forcedArms(search, [RUSH_DEF])[RUSH_DEF.name];
  dealt = resolveRushArm(RUSH_ON, forced, () => dealRush(Math.random));
  return dealt;
}

/** The arm if it has been dealt this session, else null (the tagged marks are sent only once dealt). */
export function rushArmIfDealt(): RushArm | null {
  return dealt;
}

/** Forgets the deal (tests). */
export function resetRushArm(): void {
  dealt = null;
}
