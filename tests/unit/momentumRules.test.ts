import { describe, expect, it } from 'vitest';

import { bannerGuardMs, BANNER_GUARD_GRACE_MS } from '../../src/scenes/game/bannerGuardRules';
import { GIFT, LAST_GLOW } from '../../src/scenes/concert/momentum/momentum.data';
import {
  giftCoins,
  giftDue,
  lastPadlockAlpha,
  lastPadlockGlows,
} from '../../src/scenes/concert/momentum/momentumRules';

describe('lastPadlockGlows', () => {
  it('glows only after the second padlock, while the cage is shut and the place stays', () => {
    expect(lastPadlockGlows(2, true, false)).toBe(true);
    expect(lastPadlockGlows(1, true, false)).toBe(false);
    expect(lastPadlockGlows(3, true, false)).toBe(false);
    expect(lastPadlockGlows(2, false, false)).toBe(false);
    expect(lastPadlockGlows(2, true, true)).toBe(false);
  });
});

describe('lastPadlockAlpha', () => {
  it('stays inside its range and is higher for a fuller band', () => {
    for (let t = 0; t < 2000; t += 50) {
      const a = lastPadlockAlpha(t, 2, 5);
      expect(a).toBeGreaterThanOrEqual(LAST_GLOW.alphaLow - 1e-9);
      expect(a).toBeLessThanOrEqual(LAST_GLOW.alphaHigh + 1e-9);
    }
    const peak = LAST_GLOW.pulseMs / 4;
    expect(lastPadlockAlpha(peak, 5, 5)).toBeGreaterThan(lastPadlockAlpha(peak, 1, 5));
  });
});

describe('giftDue', () => {
  it('fires once, on the rising edge, for a newcomer', () => {
    expect(giftDue(true, false, false, 0)).toBe(true);
    expect(giftDue(true, true, false, 0)).toBe(false);
    expect(giftDue(false, false, false, 0)).toBe(false);
    expect(giftDue(true, false, true, 0)).toBe(false);
    expect(giftDue(true, false, false, GIFT.fewPlaces)).toBe(false);
  });
});

describe('giftCoins', () => {
  it('pays most of the next chair, never under the minimum', () => {
    expect(giftCoins(400)).toBe(300);
    expect(giftCoins(10)).toBe(GIFT.minCoins);
  });
  it('pays a floor when every chair is taken', () => {
    expect(giftCoins(null)).toBe(GIFT.floorCoins);
  });
});

describe('bannerGuardMs', () => {
  it('lasts the Frenzy window plus half a second', () => {
    expect(bannerGuardMs(5000, 1300)).toBe(5000 + BANNER_GUARD_GRACE_MS);
    expect(bannerGuardMs(500, 1300)).toBe(1300 + BANNER_GUARD_GRACE_MS);
  });
});
