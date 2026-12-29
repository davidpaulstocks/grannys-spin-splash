/** The one rule for a feature's kill switch: its data flag, and `?name=0` where test links work (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from './testSave';

export function featureOn(
  param: string,
  on: boolean,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return on && !(links && new URLSearchParams(search).get(param) === '0');
}
