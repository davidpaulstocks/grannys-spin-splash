/** Whether a place has its gang (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { GANG_ON, GANG_PARAM } from './gang.data';
import { setOf } from '../worlds/gangSets';

/** Whether `place` plays with its gang: the switch, the place (its pack must be in: without it the painted place plays with the old pool), and (where test links work) `?gang=0`. */
export function gangFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (!GANG_ON || !place || !setOf(place)) return false;
  return !(links && new URLSearchParams(search).get(GANG_PARAM) === '0');
}
