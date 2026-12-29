/**
 * A place's caged bandleader is never also a target (owner: "Fern bouncing around as an actual hit-able character, but yet she's
 * meant to be locked in this cage"). The singers that bounce, drift and sway through a show are the other places' leaders, so a
 * place's own singer (the Garden's Frogzilla Fern, the frog with the flute) is left out of what it throws. She is shown only in
 * the cage and in the freed celebration.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { SINGER_DEF_IDS } from '../targets.data';

/** The kill switch: false and every singer may be thrown anywhere, as before. `?fernfix=0` does the same in a test-link build. */
export const FERN_ONLY_CAGED = true;
export const FERN_PARAM = 'fernfix';

export function fernFixOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = FERN_ONLY_CAGED,
): boolean {
  return on && !(links && new URLSearchParams(search).get(FERN_PARAM) === '0');
}

/** The singer target ids a place may throw: every singer but its own caged leader's. */
export function singerIdsFor(placeId: string, ids: readonly string[] = SINGER_DEF_IDS, on: boolean = fernFixOn()): readonly string[] {
  if (!on) return ids;
  const own = `singer_${placeId}`;
  const rest = ids.filter((id) => id !== own);
  return rest.length ? rest : ids;
}

/** One singer id for a place at random (`roll` 0 to 1), or undefined when there are none. */
export function pickSinger(placeId: string, roll: number): string | undefined {
  const ids = singerIdsFor(placeId);
  return ids[Math.floor(roll * ids.length)];
}

/** The singer the fuse's unveil throws: the place's own when it is not caged-and-hidden, else another leader's (never the caged one). */
export function fuseSingerFor(placeId: string, ids: readonly string[] = SINGER_DEF_IDS, on: boolean = fernFixOn()): string {
  const own = `singer_${placeId}`;
  if (!on) return ids.includes(own) ? own : 'singer_garden';
  const rest = singerIdsFor(placeId, ids, on).filter((id) => id !== 'singer_garden' || placeId !== 'garden');
  return rest.find((id) => id !== own && id !== 'singer_garden') ?? rest[0] ?? 'singer_garden';
}
