/**
 * Whether the fuse factor is on. Lane M's `armOf(FUSE_EXPERIMENT)` replaces `fuseArmOn` when it lands;
 * until then `?arm=fuse:on` (test-link builds only, read through `pageSearch`) turns it on, and a build
 * with no test links never does.
 */

import { pageSearch } from '../../../systems/testSave';

export const FUSE_ARM_NAME = 'fuse';

/** True when `search` forces the fuse arm on. Pure, for tests. */
export function fuseOnFrom(search: string): boolean {
  const raw = new URLSearchParams(search).get('arm');
  if (!raw) return false;
  return raw.split(',').some((p) => p === `${FUSE_ARM_NAME}:on`);
}

/** The fuse arm for this page. */
export function fuseArmOn(): boolean {
  return fuseOnFrom(pageSearch());
}
