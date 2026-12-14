import { describe, expect, it } from 'vitest';

import { starShare } from '../../src/scenes/show/showHudRules';

describe('starShare', () => {
  it('shows earned stars as solid gold whatever the progress is', () => {
    expect(starShare(0, 1, 0)).toBe(1);
    expect(starShare(0, 2, 0.4)).toBe(1);
    expect(starShare(1, 2, 0)).toBe(1);
  });

  it('fills only the star being worked on', () => {
    expect(starShare(1, 1, 0.5)).toBeCloseTo(0.425);
    expect(starShare(2, 1, 0.5)).toBe(0);
    expect(starShare(0, 0, 0.25)).toBeCloseTo(0.2125);
  });

  it('never counts ahead: the act just won leaves the next star empty', () => {
    // Act one won with progress still at 1: star two must read empty, not full.
    expect(starShare(1, 1, 0)).toBe(0);
    const shares = [0, 1, 2].map((i) => starShare(i, 1, 0));
    expect(shares).toEqual([1, 0, 0]);
  });

  it('clamps progress', () => {
    expect(starShare(0, 0, 2)).toBeCloseTo(0.85);
    expect(starShare(0, 0, -1)).toBe(0);
  });
});
