/** The gold thing takes the aim before anything else, as a prize does, led ahead to where the bomb will meet it (package D1). */

import { flightSeconds } from '../aimLead';
import type { AimEntry } from '../controls/aimRules';
import { depthLead } from '../depthfire/DepthFire';
import { leadSecondsOf } from '../launchers/flight/flightTimeRules';
import type { LauncherSpec } from '../launchers/launcher.types';
import { goldThing } from './goldLive';

/** The aim's entry for it (none while nothing is gold). */
export function goldThingTargets(
  origin: { readonly x: number; readonly y: number },
  launcher: LauncherSpec | undefined,
  boltSpeed = 1,
): AimEntry[] {
  const g = goldThing();
  if (!g) return [];
  const clock = depthLead(launcher, origin, leadSecondsOf(launcher));
  return [g.aim(origin, clock ?? ((d) => flightSeconds(d, boltSpeed)))];
}
