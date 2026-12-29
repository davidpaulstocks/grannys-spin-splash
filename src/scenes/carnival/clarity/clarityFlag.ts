/** Which of the clear Garden's features play (pure over their inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import {
  CLARITY_FEATURES,
  CLARITY_ON,
  CLARITY_PARAM,
  CLARITY_PLACE,
  type ClarityFeature,
} from './clarity.data';

export function clarityFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = CLARITY_ON,
): ReadonlySet<ClarityFeature> {
  const q = new URLSearchParams(links ? search : '');
  if (!on || place !== CLARITY_PLACE || q.get(CLARITY_PARAM) === '0') return new Set();
  const all = Object.keys(CLARITY_FEATURES) as ClarityFeature[];
  return new Set(all.filter((f) => CLARITY_FEATURES[f] && q.get(f) !== '0'));
}

let here: ReadonlySet<ClarityFeature> = new Set();

/** The place being played has changed (undefined: none). */
export function enterClarity(place: string | undefined): void {
  here = clarityFor(place);
}

/** Whether `f` plays on the world now on the screen. */
export const clear = (f: ClarityFeature): boolean => here.has(f);
