/** Whether a place plays grounded creatures (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { GROUNDED_ON, GROUNDED_PARAM, GROUNDED_PLACES } from './grounded.data';

/** Whether `place` plays grounded: the switch, the place, and (where test links work) `?grounded=0`. */
export function groundedFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (!GROUNDED_ON || !place || !GROUNDED_PLACES.includes(place)) return false;
  return !(links && new URLSearchParams(search).get(GROUNDED_PARAM) === '0');
}
