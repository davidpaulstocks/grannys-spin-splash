/**
 * The big buy button (`shop/cta/`): when the next launcher can be bought, a large gold card with its
 * picture and price stands under the HUD until it is tapped. Settled, never dealt, so it costs no event
 * name: on wherever the Carnival is played (every plain build), and `?arm=buycta:off` in a test-link
 * build plays without it (the full bar then opens by itself, as before). Worked out once per address.
 */

import type { ExperimentDef } from '../../../../systems/experiments.data';
import { forcedArms } from '../../../../systems/experiments';
import { TEST_LINKS_ENABLED, carnivalOn, pageSearch } from '../../../../systems/testSave';

export const BUY_CTA_ARM: ExperimentDef = { name: 'buycta', arms: ['off', 'on'] };

/** The `buycta` arm for an address (pure): a forced arm in a test build wins, else on wherever the Carnival is played. */
export function resolveBuyCtaArm(address: string, links: boolean): string {
  const search = links ? address : '';
  const forced = forcedArms(search, [BUY_CTA_ARM])[BUY_CTA_ARM.name];
  return forced ?? (carnivalOn(search, links) ? 'on' : 'off');
}

const _cache = new Map<string, boolean>();

export function buyCtaOn(): boolean {
  const search = pageSearch();
  let on = _cache.get(search);
  if (on === undefined) {
    on = resolveBuyCtaArm(search, TEST_LINKS_ENABLED) === 'on';
    _cache.set(search, on);
  }
  return on;
}
