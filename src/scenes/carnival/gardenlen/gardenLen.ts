/** Which Garden this player walks: `?garden=quick|long` or `?arm=gardenlen:quick` in a test link, the dealt arm while it is dealt, else the data flag. */

import { armOf, forcedArms } from '../../../systems/experiments';
import { GARDENLEN_EXPERIMENT } from '../../../systems/experiments.data';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import type { PlacePace } from '../waves/placePace.data';
import { featureOn } from '../../../systems/featureSwitch';
import { EXPRESS_PACE } from './express.data';
import { expressNow, resetExpress } from './express';
import {
  GARDENLEN_DEALT,
  GARDENLEN_PLACE,
  GARDEN_QUICK,
  QUICK_ON,
  QUICK_PACE,
  QUICK_PARAM,
} from './gardenLen.data';

export type GardenLen = 'long' | 'quick';

const PARAM = 'garden';
const asLen = (v: string | null | undefined): GardenLen | null =>
  v === 'quick' || v === 'long' ? v : null;

/** The rule (pure, unit-tested): a link says so, else the deal, else the flag. */
export function lenFor(o: {
  readonly search: string;
  readonly links: boolean;
  readonly dealt: () => string | null;
  readonly quick: boolean;
}): GardenLen {
  if (o.links) {
    const named =
      asLen(new URLSearchParams(o.search).get(PARAM)) ??
      asLen(forcedArms(o.search, [GARDENLEN_EXPERIMENT])[GARDENLEN_EXPERIMENT.name]);
    if (named) return named;
  }
  return asLen(o.dealt()) ?? (o.quick ? 'quick' : 'long');
}

let settled: GardenLen | null = null;

/** This player's Garden: settled once a session, so a wave never changes its mind about the path it is on. */
export function gardenLen(): GardenLen {
  settled ??= lenFor({
    search: pageSearch(),
    links: TEST_LINKS_ENABLED,
    dealt: () => (GARDENLEN_DEALT ? armOf(GARDENLEN_EXPERIMENT) : null),
    quick: GARDEN_QUICK,
  });
  return settled;
}

/** Whether the quick Garden's own rules are on: the constant, and `?quick=0` puts them off in a test build. */
export function quickRulesOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return featureOn(QUICK_PARAM, QUICK_ON, search, links);
}

/** The 40-second or the quick round's shape, or null where the usual one stands. */
export function quickPace(placeId: string): PlacePace | null {
  if (expressNow(placeId)) return EXPRESS_PACE;
  return placeId === GARDENLEN_PLACE && gardenLen() === 'quick' && quickRulesOn()
    ? QUICK_PACE
    : null;
}

/** Forgets the session (tests); `len` settles it, as a Garden that is not the 40-second one. */
export function resetGardenLen(len: GardenLen | null = null): void {
  settled = len;
  resetExpress(len ? false : null);
}
