/**
 * The re-voiced hits (docs/COMBAT_FEEL_2026-12-30.md, WP-C2): a click, a body a phone's speaker can play and
 * a wet tail; a kill's own bigger voice; the band stepping back under it; the iPhone ringer switch.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';

/** The kill switch: false and the hits sound as they did. `?hitsound=0` (or `=old`) does the same in a test-link build. */
export const HITSOUND_ON = true;
export const HITSOUND_PARAM = 'hitsound';

export function hitSoundOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = HITSOUND_ON,
): boolean {
  const asked = links ? new URLSearchParams(search).get(HITSOUND_PARAM) : null;
  return on && asked !== '0' && asked !== 'old';
}
