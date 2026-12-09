import { describe, expect, it } from 'vitest';

import { coverFit } from '../../src/utils/coverFit';

const AREA = { x: -140, y: 0, width: 1560, height: 720 };

describe('coverFit', () => {
  it('fills a wider area by width and trims the top and bottom evenly', () => {
    const r = coverFit(1680, 720, { x: 0, y: 0, width: 1280, height: 720 });
    expect(r.height).toBeCloseTo(720);
    expect(r.width).toBeCloseTo(1680);
    expect(r.x).toBeCloseTo(-200);
    const wide = coverFit(900, 1600, AREA);
    expect(wide.width).toBeCloseTo(1560);
    expect(wide.height).toBeCloseTo(1560 * (1600 / 900));
    expect(wide.y).toBeCloseTo((720 - wide.height) / 2);
  });
  it('always covers the area and keeps the aspect', () => {
    for (const [w, h] of [
      [1680, 720],
      [900, 1600],
      [100, 100],
    ]) {
      const r = coverFit(w, h, AREA);
      expect(r.x).toBeLessThanOrEqual(AREA.x + 1e-6);
      expect(r.y).toBeLessThanOrEqual(AREA.y + 1e-6);
      expect(r.x + r.width).toBeGreaterThanOrEqual(AREA.x + AREA.width - 1e-6);
      expect(r.y + r.height).toBeGreaterThanOrEqual(AREA.y + AREA.height - 1e-6);
      expect(r.width / r.height).toBeCloseTo(w / h);
    }
  });
  it('returns the area for a broken picture size', () => {
    expect(coverFit(0, 0, AREA)).toEqual(AREA);
  });
});
