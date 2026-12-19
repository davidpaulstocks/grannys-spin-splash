import { afterAll, describe, expect, it } from 'vitest';

import { ghostMarginLogical, keepSpotInView } from '../../src/scenes/concert/ghostSeatRules';
import { portraitWallArea } from '../../src/scenes/game/gigLayout';
import { setViewSize, viewSizeFor, view } from '../../src/utils/view';
import { ghostSpot } from '../../src/scenes/concert/ghostSeatRules';

const FRAMES: readonly (readonly [number, number])[] = [
  [314, 560],
  [360, 640],
  [390, 844],
  [414, 896],
  [896, 414],
];

afterAll(() => {
  setViewSize({ width: 1280, height: 720, portrait: false });
});

describe('the buyable chair stays inside the view', () => {
  for (const [w, h] of FRAMES) {
    it(`at ${w}x${h}, every ghost spot of every band size has 24 screen px around its ring`, () => {
      setViewSize(viewSizeFor(w, h, true));
      const margin = ghostMarginLogical(view.width, w);
      const area = view.portrait ? portraitWallArea() : { x: 280, y: 160, width: 720, height: 400 };
      for (let seated = 0; seated < 20; seated++) {
        const g = ghostSpot(area, seated, undefined, w);
        const reach = g.radius * 1.12 + margin - 1e-6;
        expect(g.x - reach).toBeGreaterThanOrEqual(view.left);
        expect(g.x + reach).toBeLessThanOrEqual(view.right);
        expect(g.y - reach).toBeGreaterThanOrEqual(view.top);
        expect(g.y + reach).toBeLessThanOrEqual(view.bottom);
      }
    });
  }
  it('a spot off the right edge is pulled in, one already inside is untouched', () => {
    const bounds = { left: 0, right: 720, top: 0, bottom: 1280 };
    const out = keepSpotInView({ x: 710, y: 600, radius: 80 }, bounds, 40);
    expect(out.x + out.radius * 1.12 + 40).toBeLessThanOrEqual(720 + 1e-6);
    const same = { x: 360, y: 600, radius: 80 };
    expect(keepSpotInView(same, bounds, 40)).toEqual(same);
  });
});
