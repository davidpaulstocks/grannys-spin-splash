/** Which Garden this player walks: `?garden=quick|long` or `?arm=gardenlen:quick` in a test link, the dealt arm while it is dealt, else the data flag. */

import * as poki from '../../../poki';
import { armOf, forcedArms } from '../../../systems/experiments';
import { GARDENLEN_EXPERIMENT } from '../../../systems/experiments.data';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import type { PlacePace } from '../waves/placePace.data';
import { GARDENLEN_DEALT, GARDENLEN_PLACE, GARDEN_QUICK, QUICK_PACE } from './gardenLen.data';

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
const sent = new Set<string>();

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

/** The quick round's shape, or null where the usual one stands. */
export function quickPace(placeId: string): PlacePace | null {
  return placeId === GARDENLEN_PLACE && gardenLen() === 'quick' ? QUICK_PACE : null;
}

/** `gardenlen/quick/start|complete`, each once a session, only while the arm is dealt. The long arm is the Garden's own `place/garden` count less these. */
export function gardenLenMark(
  placeId: string,
  step: 'start' | 'complete',
  dealt: boolean = GARDENLEN_DEALT,
): void {
  if (!dealt || placeId !== GARDENLEN_PLACE || gardenLen() !== 'quick' || sent.has(step)) return;
  sent.add(step);
  poki.measure(GARDENLEN_EXPERIMENT.name, 'quick', step);
}

/** Forgets the session (tests); `len` settles it. */
export function resetGardenLen(len: GardenLen | null = null): void {
  settled = len;
  sent.clear();
}
