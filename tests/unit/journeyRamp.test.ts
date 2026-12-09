import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  HARDER_FILL_FACTOR,
  HARDEST_FILL,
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
    // The star fills harder from the second place on, never below HARDEST_FILL (2026-12-09).
    expect(last.fill).toBeCloseTo(Math.max(HARDEST_FILL, LAST_PLACE_FILL * HARDER_FILL_FACTOR));
    expect(last.decay).toBeCloseTo(LAST_PLACE_DECAY);
    expect(rampAt(OPENING_RAMPS.length - 1, MAP_PLACES.length).bandCap).toBe(PLAIN_RAMP.bandCap);
  });

  it('keeps the Garden gentle and makes every later place fill slower than before', () => {
    expect(rampAt(0, MAP_PLACES.length).fill).toBe(OPENING_RAMPS[0]?.fill);
    for (let i = 1; i < MAP_PLACES.length; i++) {
      expect(rampAt(i, MAP_PLACES.length).fill).toBeGreaterThanOrEqual(HARDEST_FILL);
    }
    expect(rampAt(1, MAP_PLACES.length).fill).toBeCloseTo(
      (OPENING_RAMPS[1]?.fill ?? 0) * HARDER_FILL_FACTOR,
    );
  });

  it('leaves the Grand Finale and unknown places alone', () => {
    expect(rampFor('finale')).toBe(PLAIN_RAMP);
    expect(rampFor('nowhere')).toBe(PLAIN_RAMP);
  });
});
