/** The HOLD arm of this session: dealt once, 50/50, session-only (never saved). */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { forcedArms } from '../../../systems/experiments';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { HOLD_FACTOR, HOLD_ON } from './hold.data';
import { dealHold, resolveHoldArm, type HoldArm } from './holdRules';
import { dealtHoldArm, setHoldArm } from './holdState';

const HOLD_DEF: ExperimentDef = { name: HOLD_FACTOR, arms: ['off', 'on'] };

/** The session's arm, dealt on the first call; from then on `holdOn()` answers. */
export function holdArm(): HoldArm {
  const had = dealtHoldArm();
  if (had) return had;
  const search = TEST_LINKS_ENABLED ? pageSearch() : '';
  const forced = forcedArms(search, [HOLD_DEF])[HOLD_DEF.name];
  const arm = resolveHoldArm(HOLD_ON, forced, () => dealHold(Math.random));
  setHoldArm(arm);
  return arm;
}
