/** Whether a place has its gang (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { gangSetOf } from '../worlds/gangSets';
import { GANG_ON, GANG_PARAM } from './gang.data';

/** Whether `place` plays with its gang: the switch, the place, and (where test links work) `?gang=0`. */
export function gangFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (!GANG_ON || !place || !gangSetOf(place)) return false;
  return !(links && new URLSearchParams(search).get(GANG_PARAM) === '0');
}
