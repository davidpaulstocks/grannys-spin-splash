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

describe('the chest slam hard close (real clock)', () => {
  it('is due 3.2 s after it opened, later than its own close and sooner than 5 s', async () => {
    const { CHEST_HARD_CLOSE_MS, hardCloseDue } =
      await import('../../src/scenes/concert/chest/chestHardClose');
    const { CHEST_REVEAL_TOTAL_MS } =
      await import('../../src/scenes/concert/chest/chestRevealRules');
    expect(CHEST_HARD_CLOSE_MS).toBe(3200);
    expect(CHEST_HARD_CLOSE_MS).toBeGreaterThan(CHEST_REVEAL_TOTAL_MS);
    expect(hardCloseDue(1000, 4199)).toBe(false);
    expect(hardCloseDue(1000, 4200)).toBe(true);
  });
});
