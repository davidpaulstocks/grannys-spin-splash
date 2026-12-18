import { beforeEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { currentPlaceId, isComplete, placeState } from '../../src/scenes/concert/concertState';
import { seatsFor } from '../../src/scenes/concert/concertRules';
import { SaveManager } from '../../src/systems/SaveManager';
import { concertPlaceLink, testSaveLink } from '../../src/systems/testSave';

describe('the Concert test links', () => {
  beforeEach(() => localStorage.clear());

  it('reads ?concertplace= only for a real place', () => {
    expect(concertPlaceLink('?concertplace=kitchen')).toBe('kitchen');
    expect(concertPlaceLink('?concertplace=nowhere')).toBeNull();
    expect(testSaveLink('?concertplace=kitchen')).toBe('place');
  });

  it('opens the Concert in the named place, fully seated, with 100k coins', () => {
    const id = MAP_PLACES[3]?.id ?? 'garden';
    const save = new SaveManager('place', id).load();
    expect(currentPlaceId(save)).toBe(id);
    expect(placeState(save, id)).toEqual({ seats: seatsFor(id), padlocks: 0 });
    expect(save.vault).toBe(100_000);
  });

  it('makes every place complete under ?unlock=all', () => {
    const save = new SaveManager('everything').load();
    expect(MAP_PLACES.every((p) => isComplete(save, p.id))).toBe(true);
  });
});
