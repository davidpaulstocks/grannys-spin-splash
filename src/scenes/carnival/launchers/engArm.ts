/**
 * Whether the engines program is on for this page (`resolveEngArm` in `systems/btFactors.ts`), worked
 * out once per address: each engine's own pull, release, knock, tether and sounds. Off by default;
 * `?arm=eng:on` in a test-link build. Pure rules never read it: they take an `eng` flag.
 */

import { resolveEngArm } from '../../../systems/btFactors';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';

const _cache = new Map<string, boolean>();

/** True when `?arm=eng:on` is forced in a test-link build. */
export function engOn(): boolean {
  const search = pageSearch();
  let on = _cache.get(search);
  if (on === undefined) {
    on = resolveEngArm(search, TEST_LINKS_ENABLED) === 'on';
    _cache.set(search, on);
  }
  return on;
}
