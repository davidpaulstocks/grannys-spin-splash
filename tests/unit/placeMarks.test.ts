import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { placeLookFor, placeMarkFor } from '../../src/scenes/map/placeStates';
import type { SaveData } from '../../src/types/save';

function id(i: number): string {
  return MAP_PLACES[i]?.id ?? '';
}

function saveWith(stars: number[]): SaveData {
  const save = { showStars: {}, openedPlaces: [] } as unknown as SaveData;
  stars.forEach((s, i) => {
    save.showStars[MAP_PLACES[i]!.id] = s;
  });
  return save;
}

describe('caged-open mark', () => {
  it('marks a passed place with one or two stars in the first two places', () => {
    const save = saveWith([3, 1]);
    const second = id(1);
    expect(placeLookFor(save, second)).toBe('done');
    expect(placeMarkFor(save, second)).toBe('caged-open');
    expect(placeMarkFor(save, id(0))).toBeNull();
  });
  it('does not mark the next place or a later one', () => {
    const save = saveWith([3, 1]);
    expect(placeMarkFor(save, id(2))).toBeNull();
    expect(placeMarkFor(save, id(5))).toBeNull();
  });
  it('does not mark a place being revealed', () => {
    const save = saveWith([1]);
    expect(placeMarkFor(save, id(0), { restoredId: id(0) })).toBeNull();
  });
});
