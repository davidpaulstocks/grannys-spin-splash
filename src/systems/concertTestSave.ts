/** The Concert part of the test saves (test links only): who is complete and where a tester lands. */

import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import { PADLOCKS } from '../scenes/concert/concert.data';
import { seatsFor } from '../scenes/concert/concertRules';
import type { ConcertPlace } from '../types/save';
import type { TestSaveKind } from './testSave';

/** The bank a `?concertplace=` tester starts with. */
export const CONCERT_TEST_COINS = 100_000;

/**
 * The Concert's saved places for a test save. `everything` has every place complete (bandleader freed,
 * whole band seated); `place` has every place before `placeId` complete and `placeId` fully seated with
 * no padlock broken, so the Concert opens there. Any other save starts with nothing.
 */
export function concertTestState(
  kind: TestSaveKind | null,
  placeId: string | null,
): Record<string, ConcertPlace> {
  const state: Record<string, ConcertPlace> = {};
  if (kind === 'everything') {
    for (const p of MAP_PLACES) state[p.id] = { seats: seatsFor(p.id), padlocks: PADLOCKS };
  } else if (kind === 'place' && placeId !== null) {
    for (const p of MAP_PLACES) {
      if (p.id === placeId) {
        state[p.id] = { seats: seatsFor(p.id), padlocks: 0 };
        break;
      }
      state[p.id] = { seats: seatsFor(p.id), padlocks: PADLOCKS };
    }
  }
  return state;
}
