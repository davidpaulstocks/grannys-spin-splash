/** Whether one fix of the second polish pass is on (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../systems/testSave';
import { POLISH2, POLISH2_PARAM, type Polish2 } from './polish2.data';

export function polish2On(
  what: Polish2,
  on: boolean = POLISH2[what],
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (!on || !links) return on;
  const asked = new URLSearchParams(search).get(POLISH2_PARAM);
  return asked !== '0' && !(asked?.split(',').includes(`-${what}`) ?? false);
}
