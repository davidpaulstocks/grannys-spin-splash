/**
 * The progress and rewards layer (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md: the stickers, the
 * villain's hoard, the map card's flag, stars, band and next hoard). Settled, never dealt, so it costs
 * no event name: on wherever the Carnival is played (every plain build), and `?arm=progress:off` in a
 * test-link build plays without it. Worked out once per address.
 */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { forcedArms } from '../../../systems/experiments';
import { TEST_LINKS_ENABLED, carnivalOn, pageSearch } from '../../../systems/testSave';

export const PROGRESS_ARM: ExperimentDef = { name: 'progress', arms: ['off', 'on'] };

/** The `progress` arm for an address (pure): a forced arm in a test build wins, else on wherever the Carnival is played. */
export function resolveProgressArm(address: string, links: boolean): string {
  const search = links ? address : '';
  const forced = forcedArms(search, [PROGRESS_ARM])[PROGRESS_ARM.name];
  return forced ?? (carnivalOn(search, links) ? 'on' : 'off');
}

const _cache = new Map<string, boolean>();

export function progressOn(): boolean {
  const search = pageSearch();
  let on = _cache.get(search);
  if (on === undefined) {
    on = resolveProgressArm(search, TEST_LINKS_ENABLED) === 'on';
    _cache.set(search, on);
  }
  return on;
}
