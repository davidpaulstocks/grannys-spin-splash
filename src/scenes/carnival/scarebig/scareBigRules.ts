/** Scare big as pure rules (unit-tested): where it plays, what a hit takes, and how much his stands shrink. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { featureOn } from '../../../systems/featureSwitch';
import { SCARE_BIG, SCARE_BIG_ON, SCARE_BIG_PARAM } from './scareBig.data';

/** Whether the boss of `placeId` is fought this way (the switch, and `?scarebig=0` where test links work). */
export function scareBigAt(
  placeId: string,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return (
    SCARE_BIG.places.includes(placeId) && featureOn(SCARE_BIG_PARAM, SCARE_BIG_ON, search, links)
  );
}

/** What a hit of `damage` takes from a boss of `maxHp`: `1 / hits` as much, never over a `minHits`th of him. */
export function scareDamage(damage: number, maxHp: number): number {
  if (!(damage > 0)) return damage;
  // A hair over the exact share, so `minHits` of them always finish him.
  return Math.min(damage / SCARE_BIG.hits, (maxHp / SCARE_BIG.minHits) * (1 + 1e-9));
}

/** The share of the usual stands (their par times and henchmen) the boss of `placeId` makes. */
export const standShare = (placeId: string): number => (scareBigAt(placeId) ? SCARE_BIG.hits : 1);
