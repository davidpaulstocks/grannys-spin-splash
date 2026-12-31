/**
 * Whether this session plays the wheel of worlds: every player's since the win and wheel (`wheelForAll`);
 * with that switched off, the dealt arm `wheel` (50/50 once, kept in the save). Cached for the page. `?arm=wheel:on|off` and `?wheel=0` force it where test links work;
 * `WHEEL_ON` is the kill switch. Everything outside a browser (unit tests) plays the linear journey
 * unless a test sets the arm. It needs the win moment (the wheel is its card).
 */

import { winOn } from '../../../systems/btFactors';
import { armOf, forcedArms } from '../../../systems/experiments';
import { WHEEL_EXPERIMENT } from '../../../systems/experiments.data';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { wheelForAll } from '../reward/rewardSwitch';
import { WHEEL_ON } from './wheel.data';

let arm: 'on' | 'off' | null = null;

/** The test-link switch: `?wheel=0` (test links only) is off. */
export function wheelSwitchedOff(search: string, links: boolean = TEST_LINKS_ENABLED): boolean {
  return links && new URLSearchParams(search).get('wheel') === '0';
}

/** The arm of this session, dealt on first use. */
export function wheelArm(): 'on' | 'off' {
  if (arm) return arm;
  const hasPage = typeof document !== 'undefined' && !/jsdom/i.test(navigator.userAgent);
  const search = pageSearch();
  if (!WHEEL_ON || !hasPage || wheelSwitchedOff(search)) arm = 'off';
  else {
    const forced = forcedArms(search, [WHEEL_EXPERIMENT])[WHEEL_EXPERIMENT.name];
    arm = (forced ?? (wheelForAll() ? 'on' : armOf(WHEEL_EXPERIMENT))) === 'on' ? 'on' : 'off';
  }
  return arm;
}

/** Whether the wheel is on for this player (and the win moment it lives in). */
export const wheelOn = (): boolean => wheelArm() === 'on' && winOn();

/** Sets the session's arm (tests and debug hooks only). */
export function setWheelArm(a: 'on' | 'off' | null): void {
  arm = a;
}
