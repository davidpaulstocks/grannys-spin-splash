import { describe, expect, it } from 'vitest';

import { coinPourPlan, drainedValue } from '../../src/ui/coinPourRules';

describe('the coin pour', () => {
  it('uses more coins for a bigger price, within a range', () => {
    expect(coinPourPlan(100).coins).toBeLessThan(coinPourPlan(5_000_000).coins);
    expect(coinPourPlan(1).coins).toBeGreaterThanOrEqual(16);
    expect(coinPourPlan(9e15).coins).toBeLessThanOrEqual(28);
  });

  it('drains the counter by exactly the price and never below zero', () => {
    expect(drainedValue(1000, 400, 0)).toBe(1000);
    expect(drainedValue(1000, 400, 0.5)).toBe(800);
    expect(drainedValue(1000, 400, 1)).toBe(600);
    expect(drainedValue(100, 400, 1)).toBe(0);
    expect(drainedValue(1000, 400, 7)).toBe(600);
  });
});
