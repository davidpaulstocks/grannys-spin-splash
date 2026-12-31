/**
 * Whether the wheel plays its uplifted look (a very big arc of world pictures with their names, and an
 * aeroplane fly-over of the painted map) or the earlier wheel and paper-map flight. `WHEEL_UPLIFT_ON` is
 * the kill switch; `?wheeluplift=0` switches it off where test links work. Cached for the page.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { wheelFlies } from '../../../slowfight/wheelFlight';
import { LIGHT_TIME, UPLIFT_TIME, WHEEL_TIME, WHEEL_UPLIFT_ON, type WheelTimes } from './wheel.data';

let cached: boolean | null = null;

/** The test-link switch: `?wheeluplift=0` (test links only) is off. */
export function upliftSwitchedOff(search: string, links: boolean = TEST_LINKS_ENABLED): boolean {
  return links && new URLSearchParams(search).get('wheeluplift') === '0';
}

/** True when the uplifted wheel plays (never outside a browser: unit tests play the earlier one unless they say so). */
export function upliftOn(): boolean {
  if (cached !== null) return cached;
  const hasPage = typeof document !== 'undefined' && !/jsdom/i.test(navigator.userAgent);
  cached = WHEEL_UPLIFT_ON && hasPage && !upliftSwitchedOff(pageSearch());
  return cached;
}

/** Sets the session's choice (tests only). */
export function setUpliftOn(on: boolean | null): void {
  cached = on;
}

/** The beat times of whichever wheel plays (a first-ever intro passes its own). */
export const wheelTimes = (): WheelTimes => 
  upliftOn() ? (wheelFlies() ? UPLIFT_TIME : LIGHT_TIME) : WHEEL_TIME;
