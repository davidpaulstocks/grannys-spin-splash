import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  LAST_PLACE_DECAY,
  LAST_PLACE_FILL,
  OPENING_RAMPS,
  PLAIN_RAMP,
  rampAt,
  rampFor,
} from '../../src/scenes/show/journeyRamp';

describe('the journey ramp', () => {
  it('starts quick and forgiving, with a smaller band', () => {
    const garden = rampFor(MAP_PLACES[0]?.id ?? '');
    expect(garden.fill).toBeGreaterThan(2);
    expect(garden.decay).toBeLessThan(1);
    expect(garden.bandCap).toBeLessThan(12);
  });

  it('never gets easier along the way', () => {
    for (let index = 1; index < MAP_PLACES.length; index++) {
      const before = rampAt(index - 1, MAP_PLACES.length);
      const here = rampAt(index, MAP_PLACES.length);
      expect(here.fill).toBeLessThanOrEqual(before.fill);
      expect(here.decay).toBeGreaterThanOrEqual(before.decay);
      expect(here.bandCap).toBeGreaterThanOrEqual(before.bandCap);
    }
  });

  it('ends slow to fill and a scramble, with the whole band from the fourth place on', () => {
    const last = rampFor(MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '');
    expect(last.fill).toBeCloseTo(LAST_PLACE_FILL);
    expect(last.decay).toBeCloseTo(LAST_PLACE_DECAY);
    expect(rampAt(OPENING_RAMPS.length - 1, MAP_PLACES.length).bandCap).toBe(PLAIN_RAMP.bandCap);
  });

  it('leaves the Grand Finale and unknown places alone', () => {
    expect(rampFor('finale')).toBe(PLAIN_RAMP);
    expect(rampFor('nowhere')).toBe(PLAIN_RAMP);
  });
});
