import { describe, expect, it } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import {
  STRONG_FILL,
  WEAK_FILL,
  blasterFill,
  expectedIndex,
  powerNeed,
  strideOf,
} from '../../src/systems/blasterNeed';

describe('what a place expects', () => {
  it('pins the expected ladder index of the places: one new blaster a place', () => {
    const pins: Record<number, number> = {
      0: 0,
      1: 1,
      2: 2,
      3: 3,
      7: 7,
      8: 8,
      16: 16,
      17: 17,
      24: 24,
    };
    for (const [place, index] of Object.entries(pins)) {
      expect(expectedIndex(Number(place))).toBe(index);
    }
  });

  it('asks one new rung of every place', () => {
    expect([0, 2, 3, 7, 8, 16, 17, 24].map(strideOf)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
  });

  it('leaves the rungs past the 25th place as prizes beyond the journey (the ladder has 78)', () => {
    expect(GUN_LADDER.length).toBe(78);
    expect(expectedIndex(24)).toBe(24);
    expect(GUN_LADDER.length - 1 - expectedIndex(24)).toBe(53);
  });
});

describe('what a blaster does to the fill', () => {
  it('is 1 with the expected blaster and WEAK_FILL with the previous place or weaker', () => {
    expect(blasterFill(expectedIndex(7), 7)).toBe(1);
    expect(blasterFill(expectedIndex(6), 7)).toBe(WEAK_FILL);
    expect(blasterFill(0, 7)).toBe(WEAK_FILL);
  });

  it('is WEAK_FILL one rung short (a stride of one leaves no step between)', () => {
    expect(blasterFill(expectedIndex(7) - 1, 7)).toBeCloseTo(WEAK_FILL);
    expect(blasterFill(expectedIndex(24) - 1, 24)).toBeCloseTo(WEAK_FILL);
  });

  it('adds a little for each rung above, up to STRONG_FILL', () => {
    expect(blasterFill(expectedIndex(7) + 1, 7)).toBeCloseTo(1.08);
    expect(blasterFill(expectedIndex(7) + 20, 7)).toBe(STRONG_FILL);
  });

  it('reads the power need of a place', () => {
    expect(powerNeed(expectedIndex(7) - 1, 7)).toEqual({ stride: 1, have: 0, enough: false });
    expect(powerNeed(expectedIndex(7), 7)).toEqual({ stride: 1, have: 1, enough: true });
    expect(powerNeed(0, 24)).toEqual({ stride: 1, have: 0, enough: false });
  });
});
