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
  it('pins the expected ladder index of the places the owner named', () => {
    const pins: Record<number, number> = {
      0: 0,
      1: 1,
      2: 2,
      3: 4,
      7: 12,
      8: 15,
      16: 39,
      17: 43,
      24: 71,
    };
    for (const [place, index] of Object.entries(pins)) {
      expect(expectedIndex(Number(place))).toBe(index);
    }
  });

  it('has strides of 1, 2, 3 and 4 by band', () => {
    expect([0, 2].map(strideOf)).toEqual([1, 1]);
    expect([3, 7].map(strideOf)).toEqual([2, 2]);
    expect([8, 16].map(strideOf)).toEqual([3, 3]);
    expect([17, 24].map(strideOf)).toEqual([4, 4]);
  });

  it('leaves the last eight rungs as prizes beyond the journey', () => {
    expect(GUN_LADDER.length).toBe(80);
    expect(expectedIndex(24)).toBe(71);
  });
});

describe('what a blaster does to the fill', () => {
  it('is 1 with the expected blaster and WEAK_FILL with the previous place or weaker', () => {
    expect(blasterFill(expectedIndex(7), 7)).toBe(1);
    expect(blasterFill(expectedIndex(6), 7)).toBe(WEAK_FILL);
    expect(blasterFill(0, 7)).toBe(WEAK_FILL);
  });

  it('is linear between by rungs bought', () => {
    expect(blasterFill(expectedIndex(7) - 1, 7)).toBeCloseTo(1 - (1 - WEAK_FILL) / 2);
    expect(blasterFill(expectedIndex(24) - 1, 24)).toBeCloseTo(1 - (1 - WEAK_FILL) / 4);
  });

  it('adds a little for each rung above, up to STRONG_FILL', () => {
    expect(blasterFill(expectedIndex(7) + 1, 7)).toBeCloseTo(1.08);
    expect(blasterFill(expectedIndex(7) + 20, 7)).toBe(STRONG_FILL);
  });

  it('reads the power need of a place', () => {
    expect(powerNeed(expectedIndex(7) - 1, 7)).toEqual({ stride: 2, have: 1, enough: false });
    expect(powerNeed(expectedIndex(7), 7)).toEqual({ stride: 2, have: 2, enough: true });
    expect(powerNeed(0, 24)).toEqual({ stride: 4, have: 0, enough: false });
  });
});
