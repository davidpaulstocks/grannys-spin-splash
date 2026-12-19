/** Which phone control a player has: one thumb (B) on every touch device; the FIRE-button arm (A) only by `?arm=control:A` in a test build, and `?arm=control:B` forces B on a desktop. */

import { LOW_POWER } from '../../../config';
import { forcedArms } from '../../../systems/experiments';
import { CONTROL_EXPERIMENT } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';

/** The arm the page's link forces, if any (test builds only; undefined otherwise). */
export function controlArmFor(search: string, touchDevice: boolean): 'A' | 'B' {
  const forced = forcedArms(search, [CONTROL_EXPERIMENT]).control;
  if (forced === 'A' || forced === 'B') return forced;
  return touchDevice ? 'B' : 'A';
}

/** True when this player steers with one thumb: the drag is the trigger and there is no FIRE button. */
export function oneThumb(): boolean {
  return controlArmFor(pageSearch(), LOW_POWER) === 'B';
}

/** The name reported to the funnel as `control/arm/<name>`. */
export function controlArmName(thumb: boolean): string {
  return thumb ? 'thumb' : 'A';
}
