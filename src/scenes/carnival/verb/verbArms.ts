/**
 * Core loop v2's three switches (docs/CARNIVAL_VERB_DESIGN.md), now factors like any other
 * (`systems/btFactors.ts`): `simple` (the cuts: a one-glance screen, waves that flow), `chain` (a
 * soaked creature splashes its neighbours) and `prize` (every padlock hands over the next launcher).
 * All three are ON for the Carnival; `?arm=simple:off`, `chain:off`, `prize:off` or `v2:off` (all
 * three) switch them off in a test-link build, and a fit test may deal them.
 */

import { btOn, resolveBtArm, type BtFactor } from '../../../systems/btFactors';
import { pageSearch } from '../../../systems/testSave';

export type VerbArm = 'simple' | 'chain' | 'prize';
export const VERB_ARMS: readonly VerbArm[] = ['simple', 'chain', 'prize'];

/** Whether `arm` is on for an address when nothing is dealt (pure; `links` false is a build with no test links). */
export function verbOnFor(arm: VerbArm, search: string, links = true): boolean {
  return resolveBtArm(arm as BtFactor, search, links, false, () => 'off') === 'on';
}

/** The page's answers, worked out once per address (these are read every frame). */
const _cache = new Map<string, boolean>();

function cached(arm: VerbArm): boolean {
  const key = `${arm}|${pageSearch()}`;
  let on = _cache.get(key);
  if (on === undefined) {
    on = btOn(arm);
    _cache.set(key, on);
  }
  return on;
}

/** The cuts: a one-glance screen and waves that flow into each other. */
export function simpleOn(): boolean {
  return cached('simple');
}

/** Chain Splash: a creature that is soaked splashes the ones beside it. */
export function chainOn(): boolean {
  return cached('chain');
}

/** The launcher prize: every padlock broken hands over the next launcher on the ladder. */
export function prizeOn(): boolean {
  return cached('prize');
}
