import { describe, expect, it } from 'vitest';

import {
  PROMISE_BREATH,
  PROMISE_BREATH_MS,
  promiseRadius,
  restoredRadius,
} from '../../src/scenes/map/mapRules';

describe('the promise of colour', () => {
  it('is about 45% of a one-star blot', () => {
    expect(promiseRadius(1, 0) / restoredRadius(1, 1)).toBeCloseTo(0.45);
  });

  it('breathes by 8% either way over 2 seconds', () => {
    const base = restoredRadius(1, 2) * 0.45;
    expect(promiseRadius(2, PROMISE_BREATH_MS / 4)).toBeCloseTo(base * (1 + PROMISE_BREATH));
    expect(promiseRadius(2, (PROMISE_BREATH_MS * 3) / 4)).toBeCloseTo(base * (1 - PROMISE_BREATH));
    expect(promiseRadius(2, PROMISE_BREATH_MS)).toBeCloseTo(base);
  });
});
