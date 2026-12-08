import { describe, expect, it } from 'vitest';

import {
  MIST_BAND_PX,
  MIST_DEEP_ALPHA,
  MIST_THIN_AFTER_PX,
  MIST_THIN_ALPHA,
  mistAlphaAt,
} from '../../src/scenes/map/mistRules';
import {
  PROMISE_BREATH,
  PROMISE_BREATH_MS,
  promiseRadius,
  restoredRadius,
} from '../../src/scenes/map/mapRules';

describe('the mist', () => {
  it('is completely clear up to the line', () => {
    expect(mistAlphaAt(-500)).toBe(0);
    expect(mistAlphaAt(0)).toBe(0);
  });

  it('reaches the thin level 260 px past the line and the deep level 500 px after that', () => {
    expect(mistAlphaAt(MIST_THIN_AFTER_PX)).toBeCloseTo(MIST_THIN_ALPHA);
    expect(mistAlphaAt(MIST_BAND_PX)).toBeCloseTo(MIST_DEEP_ALPHA);
    expect(mistAlphaAt(5000)).toBeCloseTo(MIST_DEEP_ALPHA);
  });

  it('only thickens as it goes, and never whites out', () => {
    let last = 0;
    for (let d = 0; d <= 1500; d += 25) {
      const a = mistAlphaAt(d);
      expect(a).toBeGreaterThanOrEqual(last);
      last = a;
    }
    expect(MIST_DEEP_ALPHA).toBeLessThanOrEqual(0.7);
  });
});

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
