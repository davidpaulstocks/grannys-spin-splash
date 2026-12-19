import { describe, expect, it } from 'vitest';

import {
  catchOffset,
  catchOn,
  catchParams,
  catchRadiusScale,
  catchSpeed,
  isPerfectCatch,
  perfectRefund,
} from '../../src/scenes/concert/wallBuy/ghostCatch';
import {
  CATCH_SPEED_MAX,
  CATCH_WINDOW_MS,
  PERFECT_REFUND_SHARE,
} from '../../src/scenes/concert/wallBuy/ghostCatch.data';
import { coinTargetPoint, setCoinTarget } from '../../src/scenes/concert/coinTarget';

describe('the ghost seat catch', () => {
  it('is slow and big for the first two musicians, then a little quicker and smaller, to a cap', () => {
    expect(catchSpeed(0, false)).toBe(catchSpeed(1, false));
    expect(catchSpeed(2, false)).toBeGreaterThan(catchSpeed(1, false));
    expect(catchSpeed(40, false)).toBeLessThanOrEqual(CATCH_SPEED_MAX);
    expect(catchRadiusScale(0, false)).toBe(catchRadiusScale(1, false));
    expect(catchRadiusScale(4, false)).toBeLessThan(catchRadiusScale(1, false));
    expect(catchRadiusScale(40, false)).toBeGreaterThanOrEqual(1);
  });
  it('is gentler on a finger: slower and bigger', () => {
    expect(catchSpeed(3, true)).toBeLessThan(catchSpeed(3, false));
    expect(catchRadiusScale(3, true)).toBeGreaterThan(catchRadiusScale(3, false));
  });
  it('never moves faster than its speed, starts at its place and settles at the end', () => {
    const p = catchParams(5, 60, false);
    expect(catchOffset(p, 0)).toEqual({ dx: 0, dy: 0 });
    let worst = 0;
    let last = catchOffset(p, 0);
    for (let ms = 20; ms < CATCH_WINDOW_MS; ms += 20) {
      const o = catchOffset(p, ms);
      worst = Math.max(worst, Math.hypot(o.dx - last.dx, o.dy - last.dy) / 0.02);
      last = o;
    }
    expect(worst).toBeLessThanOrEqual(p.speed * 1.8);
    expect(Math.abs(catchOffset(p, CATCH_WINDOW_MS - 1).dx)).toBeLessThan(2);
    expect(catchOffset(p, CATCH_WINDOW_MS + 100)).toEqual({ dx: 0, dy: 0 });
    expect(catchOn(CATCH_WINDOW_MS - 1)).toBe(true);
    expect(catchOn(CATCH_WINDOW_MS)).toBe(false);
  });
  it('a perfect catch is a bullseye or on the beat, and gives a little back', () => {
    expect(isPerfectCatch(5, 60, 0.5)).toBe(true);
    expect(isPerfectCatch(55, 60, 0.5)).toBe(false);
    expect(isPerfectCatch(55, 60, 0.02)).toBe(true);
    expect(isPerfectCatch(55, 60, 0.97)).toBe(true);
    expect(perfectRefund(100)).toBe(Math.round(100 * PERFECT_REFUND_SHARE));
    expect(perfectRefund(1)).toBe(1);
  });
});

describe('where coins fly', () => {
  it('is the coin counter (null) unless a target is set', () => {
    expect(coinTargetPoint()).toBeNull();
    setCoinTarget(() => ({ x: 3, y: 4 }));
    expect(coinTargetPoint()).toEqual({ x: 3, y: 4 });
    setCoinTarget(null);
    expect(coinTargetPoint()).toBeNull();
  });
});
