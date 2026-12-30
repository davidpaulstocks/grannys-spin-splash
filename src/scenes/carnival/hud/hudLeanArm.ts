/** Deals the HUD arm: once a session, 50/50, never saved. Called as the Carnival's scene is built. */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { forcedArms } from '../../../systems/experiments';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { world3dOn } from '../../../r3d/world3d/world3dArm';
import { HUD_FACTOR, HUD_LEAN_ON } from './hudLean.data';
import { dealHud, resolveHudArm, type HudArm } from './hudLeanRules';
import { dealtHudArm, setHudArm } from './hudLeanState';

const HUD_DEF: ExperimentDef = { name: HUD_FACTOR, arms: ['full', 'lean'] };

/** The session's arm, dealt on the first call. */
export function hudArm(): HudArm {
  const had = dealtHudArm();
  if (had) return had;
  const search = TEST_LINKS_ENABLED ? pageSearch() : '';
  // The dealt 3D game plays the lean HUD (docs/SHIP3D_2026-12-30.md); the 2D arm deals it as before.
  const forced = world3dOn() ? 'lean' : forcedArms(search, [HUD_DEF])[HUD_DEF.name];
  const arm = resolveHudArm(HUD_LEAN_ON, forced, () => dealHud(Math.random));
  setHudArm(arm);
  return arm;
}
