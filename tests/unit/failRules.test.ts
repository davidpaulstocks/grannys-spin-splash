import { describe, expect, it } from 'vitest';

import {
  FAIL_BEATS,
  SAG_MAX_MS,
  failTimeline,
  panicDegrees,
  sagTimes,
  tension,
} from '../../src/scenes/show/climax/failRules';

describe('failRules', () => {
  it('tension rises as the seconds run out', () => {
    expect(tension(5, 5)).toBe(0);
    expect(tension(1, 5)).toBe(1);
    expect(tension(3, 5)).toBeCloseTo(0.5);
    expect(tension(1, 1)).toBe(1);
  });
  it('panic grows with tension', () => {
    expect(panicDegrees(7, 0)).toBe(7);
    expect(panicDegrees(7, 1)).toBeGreaterThan(panicDegrees(7, 0.5));
  });
  it('instruments sag in order inside the limit', () => {
    const t = sagTimes(20);
    expect(t).toHaveLength(20);
    expect(t[19]).toBeLessThanOrEqual(SAG_MAX_MS);
    expect([...t].sort((a, b) => a - b)).toEqual([...t]);
    expect(sagTimes(0)).toEqual([]);
  });
  it('the sequence is in order and about two seconds', () => {
    const times = failTimeline().map(([, at]) => at);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(FAIL_BEATS.card).toBeGreaterThanOrEqual(1800);
    expect(FAIL_BEATS.card).toBeLessThanOrEqual(2200);
  });
});
