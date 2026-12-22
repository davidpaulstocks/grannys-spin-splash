/**
 * The verb-design switches (docs/CARNIVAL_VERB_DESIGN.md), read from the page in test-link builds:
 * `?arm=simple:on` (the cuts: one-glance screen, no wave ceremony), `?arm=chain:on` (a soaked creature
 * splashes its neighbours) and `?arm=prize:on` (a freed singer hands over the next launcher). `?arm=v2:on`
 * turns all three on at once; any one can still be forced off beside it. With no link every arm is off
 * and the carnival runs exactly as before.
 */

import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';

export const SIMPLE_ARM: ExperimentDef = { name: 'simple', arms: ['off', 'on'] };
export const CHAIN_ARM: ExperimentDef = { name: 'chain', arms: ['off', 'on'] };
export const PRIZE_ARM: ExperimentDef = { name: 'prize', arms: ['off', 'on'] };
/** "Core loop v2": the three together. */
export const V2_ARM: ExperimentDef = { name: 'v2', arms: ['off', 'on'] };

export const VERB_ARMS: readonly ExperimentDef[] = [SIMPLE_ARM, CHAIN_ARM, PRIZE_ARM];

/** Whether `def` is on for an address: forced on, or `v2` is on and `def` is not forced off (pure). */
export function verbOnFor(def: ExperimentDef, search: string): boolean {
  const forced = forcedArms(search, [def, V2_ARM]);
  const own = forced[def.name];
  if (own) return own === 'on';
  return forced[V2_ARM.name] === 'on';
}

/** The page's answers, worked out once per address (these are read every frame). */
const _cache = new Map<string, boolean>();

function cached(def: ExperimentDef): boolean {
  const search = pageSearch();
  const key = `${def.name}|${search}`;
  let on = _cache.get(key);
  if (on === undefined) {
    on = verbOnFor(def, search);
    _cache.set(key, on);
  }
  return on;
}

/** The cuts: a one-glance screen and waves that flow into each other. */
export function simpleOn(): boolean {
  return cached(SIMPLE_ARM);
}

/** Chain Splash: a creature that is soaked splashes the ones beside it. */
export function chainOn(): boolean {
  return cached(CHAIN_ARM);
}

/** The launcher prize: every rescue hands over the next launcher on the ladder. */
export function prizeOn(): boolean {
  return cached(PRIZE_ARM);
}
