/** Whether the chain's juice is on for this page (`resolveJuiceArm` in `systems/btFactors.ts`), worked out once per address. */

import { resolveJuiceArm } from '../../../systems/btFactors';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { JUICE_IN_PLAIN_BUILD } from './juice.data';

const _cache = new Map<string, boolean>();

export function juiceOn(): boolean {
  const search = pageSearch();
  let on = _cache.get(search);
  if (on === undefined) {
    on = resolveJuiceArm(search, TEST_LINKS_ENABLED, JUICE_IN_PLAIN_BUILD) === 'on';
    _cache.set(search, on);
  }
  return on;
}
