import { describe, expect, it } from 'vitest';

import {
  CHEST_REVEAL_TOTAL_MS,
  powerShown,
  pressCloses,
} from '../../src/scenes/concert/chest/chestRevealRules';

describe('the chest reveal clock', () => {
  it('is a slam under 2.2 seconds', () => {
    expect(CHEST_REVEAL_TOTAL_MS).toBeLessThanOrEqual(2200);
  });
  it('counts POWER up and settles on the final number', () => {
    expect(powerShown(0, 10, 50)).toBe(10);
    expect(powerShown(2000, 10, 50)).toBe(50);
    const mid = powerShown(800, 10, 50);
    expect(mid).toBeGreaterThan(10);
    expect(mid).toBeLessThan(50);
  });
  it('ignores the press that opened the chest', () => {
    expect(pressCloses(50)).toBe(false);
    expect(pressCloses(400)).toBe(true);
  });
});
