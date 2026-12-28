/** Deals the HUD arm: once a session, 50/50, never saved. Called as the Carnival's scene is built. */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { forcedArms } from '../../../systems/experiments';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { HUD_FACTOR, HUD_LEAN_ON } from './hudLean.data';
import { dealHud, resolveHudArm, type HudArm } from './hudLeanRules';
import { dealtHudArm, setHudArm } from './hudLeanState';

const HUD_DEF: ExperimentDef = { name: HUD_FACTOR, arms: ['full', 'lean'] };

/** The session's arm, dealt on the first call. */
export function hudArm(): HudArm {
  const had = dealtHudArm();
  if (had) return had;
  const search = TEST_LINKS_ENABLED ? pageSearch() : '';
  const forced = forcedArms(search, [HUD_DEF])[HUD_DEF.name];
  const arm = resolveHudArm(HUD_LEAN_ON, forced, () => dealHud(Math.random));
  setHudArm(arm);
  return arm;
}
