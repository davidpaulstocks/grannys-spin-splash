import { describe, expect, it } from 'vitest';

import { FRAME_MAX_STRETCH, frameFit } from '../../src/scenes/shop/frameFit';

describe("the Shop's painted frame on an upright screen", () => {
  const PICTURE = { w: 720, h: 1309 };

  it('is shown undistorted on a screen of its own shape', () => {
    const fit = frameFit(720, 1309, PICTURE.w, PICTURE.h);
    expect(fit.x).toBeCloseTo(1);
    expect(fit.y).toBeCloseTo(1);
  });

  it('always covers the screen, and never stretches by more than the limit', () => {
    for (const height of [1280, 1309, 1400, 1480, 1560]) {
      const fit = frameFit(720, height, PICTURE.w, PICTURE.h);
      expect(PICTURE.w * fit.x).toBeGreaterThanOrEqual(720 - 0.001);
      expect(PICTURE.h * fit.y).toBeGreaterThanOrEqual(height - 0.001);
      expect(fit.y / fit.x).toBeLessThanOrEqual(FRAME_MAX_STRETCH + 0.001);
      expect(fit.y / fit.x).toBeGreaterThanOrEqual(1 / FRAME_MAX_STRETCH - 0.001);
    }
  });

  it('on the tallest phone crops less off the sides than a plain cover would', () => {
    const fit = frameFit(720, 1560, PICTURE.w, PICTURE.h);
    const cover = 1560 / PICTURE.h;
    expect(fit.x).toBeLessThan(cover);
  });
});
