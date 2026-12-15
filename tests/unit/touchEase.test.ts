import { describe, expect, it } from 'vitest';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { NO_TOUCH_EASE, touchEaseFor } from '../../src/scenes/show/touchEase';
import { TOUCH_EASE } from '../../src/scenes/show/touchEase.data';

describe('touch ease', () => {
  const garden = MAP_PLACES[0]?.id ?? '';
  const second = MAP_PLACES[1]?.id ?? '';
  const last = MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '';

  it('leaves a mouse player exactly unchanged in every place', () => {
    for (const place of MAP_PLACES) expect(touchEaseFor(place.id, false)).toEqual(NO_TOUCH_EASE);
  });
  it('leaves the Garden and the Grand Finale unchanged for a finger', () => {
    expect(touchEaseFor(garden, true)).toEqual(NO_TOUCH_EASE);
    expect(touchEaseFor('finale', true)).toEqual(NO_TOUCH_EASE);
  });
  it('eases the second place on for a finger', () => {
    for (const id of [second, last]) {
      expect(touchEaseFor(id, true)).toEqual({
        health: TOUCH_EASE.healthScale,
        fill: TOUCH_EASE.fillScale,
        time: TOUCH_EASE.timeScale,
      });
    }
    expect(TOUCH_EASE).toMatchObject({ healthScale: 0.6, fillScale: 1.25, timeScale: 1.2 });
  });
});
