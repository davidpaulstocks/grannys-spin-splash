import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  MAP_MOMENT_AFTER_PLACES,
  MOMENT,
  RIDERS,
  ZOOM,
} from '../../src/scenes/restore/interlude/mapMoment.data';
import {
  dueInputFor,
  mapMomentDue,
  momentSave,
  ridersFor,
  zoomAt,
} from '../../src/scenes/restore/interlude/mapMomentRules';
import { placeStars } from '../../src/systems/Journey';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';
import { withPlaceRecord } from '../../src/scenes/restore/restoreState';

function doneSave(ids: readonly string[]): SaveData {
  let save = new SaveManager().load();
  for (const id of ids) save = withPlaceRecord(save, id, { done: true });
  return save;
}

describe('when the map moment is due', () => {
  it('is due once three places are done, with somewhere to go', () => {
    expect(mapMomentDue({ seen: false, doneCount: MAP_MOMENT_AFTER_PLACES, hasNext: true })).toBe(
      true,
    );
  });
  it('is not due before the third place, after being seen, or with no next place', () => {
    expect(mapMomentDue({ seen: false, doneCount: 2, hasNext: true })).toBe(false);
    expect(mapMomentDue({ seen: true, doneCount: 5, hasNext: true })).toBe(false);
    expect(mapMomentDue({ seen: false, doneCount: 3, hasNext: false })).toBe(false);
  });
  it('counts the place just finished even if its record is not yet written', () => {
    const save = doneSave(['garden', 'kitchen']);
    expect(dueInputFor(save, 'toyshop', 'funfair').doneCount).toBe(3);
    expect(dueInputFor(save, 'kitchen', 'workshop').doneCount).toBe(2);
  });
  it('reads the once-only flag from the save, and an older save as not seen', () => {
    const save = doneSave(['garden', 'kitchen']);
    expect(dueInputFor(save, 'workshop', 'toyshop').seen).toBe(false);
    expect(dueInputFor({ ...save, restoreMapSeen: true }, 'workshop', 'toyshop').seen).toBe(true);
  });
});

describe('the map moment lasts about six seconds', () => {
  const total =
    MOMENT.fadeInMs + MOMENT.lingerMs + MOMENT.driveMs + MOMENT.arriveMs + MOMENT.fadeOutMs;
  it('runs between five and seven seconds on its own', () => {
    expect(total).toBeGreaterThanOrEqual(5000);
    expect(total).toBeLessThanOrEqual(7000);
  });
  it('a press speeds it up only from a moment after it opened', () => {
    expect(MOMENT.skipFromMs).toBeGreaterThan(0);
    expect(MOMENT.skipSpeed).toBeGreaterThan(1);
  });
});

describe('the zoom', () => {
  it('starts and ends at the usual zoom and shows the journey in between', () => {
    expect(zoomAt(0)).toBe(1);
    expect(zoomAt(1)).toBe(1);
    expect(zoomAt((ZOOM.outDone + ZOOM.inFrom) / 2)).toBeCloseTo(ZOOM.out, 5);
  });
  it('never goes outside the zoomed-out and usual range', () => {
    for (let i = 0; i <= 100; i++) {
      const z = zoomAt(i / 100);
      expect(z).toBeLessThanOrEqual(1);
      expect(z).toBeGreaterThanOrEqual(ZOOM.out - 1e-9);
    }
  });
});

describe('the map as the moment draws it', () => {
  it('holds three stars on every place done and the one just left, none elsewhere', () => {
    const save = doneSave(['garden', 'kitchen']);
    const map = momentSave(save, 'toyshop');
    expect(['garden', 'kitchen', 'toyshop'].map((id) => placeStars(map, id))).toEqual([3, 3, 3]);
    const others = MAP_PLACES.filter((p) => !['garden', 'kitchen', 'toyshop'].includes(p.id));
    expect(others.every((p) => placeStars(map, p.id) === 0)).toBe(true);
  });
  it('puts the most recent freed bandleaders aboard, oldest first, never more than the cap', () => {
    const ids = MAP_PLACES.slice(0, 8).map((p) => p.id);
    const riders = ridersFor(doneSave(ids.slice(0, 7)), ids[7] ?? '');
    expect(riders.length).toBe(RIDERS.max);
    expect(riders[riders.length - 1]).toBe(ids[7]);
    expect(ridersFor(doneSave(['garden', 'kitchen']), 'toyshop')).toEqual([
      'garden',
      'kitchen',
      'toyshop',
    ]);
  });
});
