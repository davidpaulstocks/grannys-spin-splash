import { describe, expect, it } from 'vitest';

import {
  bandEdges,
  clipBand,
  dropPolygon,
  DROP_TIP_RADII,
} from '../../src/scenes/concert/paintDropRules';

describe('the paint droplet', () => {
  it('has its tip up and a round bottom', () => {
    const poly = dropPolygon(36);
    expect(Math.min(...poly.map((p) => p.y))).toBeCloseTo(-36 * DROP_TIP_RADII);
    expect(Math.max(...poly.map((p) => p.y))).toBeCloseTo(36);
    expect(Math.max(...poly.map((p) => p.x))).toBeLessThanOrEqual(36.001);
  });

  it('is cut into bands that stay inside their heights', () => {
    const poly = dropPolygon(30);
    const edges = bandEdges(30, 6);
    expect(edges).toHaveLength(6);
    for (const [y0, y1] of edges) {
      const part = clipBand(poly, y0, y1);
      expect(part.length).toBeGreaterThanOrEqual(3);
      for (const p of part) {
        expect(p.y).toBeGreaterThanOrEqual(y0 - 0.001);
        expect(p.y).toBeLessThanOrEqual(y1 + 0.001);
      }
    }
  });
});
