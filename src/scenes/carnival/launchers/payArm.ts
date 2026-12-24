/**
 * Whether the payload program is on for this page (`resolvePayArm` in `systems/btFactors.ts`), worked
 * out once per address: flight by time, the volley, cluster, roller and mega payloads, and slow engines
 * that hit wide. On by default in every build; `?arm=pay:off` in a test-link build switches it off. Pure rules never read it: they take
 * a `pay` flag, and the scene's pieces pass this in.
 */

import { resolvePayArm } from '../../../systems/btFactors';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';

const _cache = new Map<string, boolean>();

/** True unless `?arm=pay:off` is forced in a test-link build. */
export function payOn(): boolean {
  const search = pageSearch();
  let on = _cache.get(search);
  if (on === undefined) {
    on = resolvePayArm(search, TEST_LINKS_ENABLED) === 'on';
    _cache.set(search, on);
  }
  return on;
}
