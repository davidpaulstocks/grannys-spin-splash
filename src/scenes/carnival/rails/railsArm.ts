/** The rails' switch: on in the carnival link, `?arm=rails:off` turns them off (test-link builds only). */

import { pageSearch } from '../../../systems/testSave';

const ARM_PARAM = 'arm';

/** False when the address says `arm=rails:off` (among any comma-separated arms). */
export function railsOnFor(search: string): boolean {
  const raw = new URLSearchParams(search).getAll(ARM_PARAM).join(',');
  if (!raw) return true;
  return !raw.split(',').includes('rails:off');
}

export function railsOn(): boolean {
  return railsOnFor(pageSearch());
}
