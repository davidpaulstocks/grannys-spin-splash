import { describe, expect, it } from 'vitest';

import { skipButtonSpot, SKIP_CLEAR_PX } from '../../src/ui/reveal/skipRules';

describe('the reveal SKIP button spot', () => {
  it('is at least 96 screen px tall at every zoom', () => {
    for (const zoom of [1, 0.8, 0.6]) {
      const spot = skipButtonSpot(zoom, 720, 640, 84, 96);
      expect(84 * spot.scale * zoom).toBeGreaterThanOrEqual(96 - 1e-9);
    }
  });

  it('stands in the middle, wholly above the bottom of what is shown', () => {
    for (const zoom of [1, 0.8]) {
      const bottom = 1000;
      const spot = skipButtonSpot(zoom, bottom, 500, 84, 96);
      expect(spot.x).toBe(500);
      const half = (84 * spot.scale) / 2;
      expect(spot.y + half).toBeLessThanOrEqual(bottom - SKIP_CLEAR_PX / zoom + 1e-9);
    }
  });
});
