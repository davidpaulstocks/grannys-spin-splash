import { describe, expect, it } from 'vitest';

import { LEADER_CAGE_H, PILL_SIDEWAYS } from '../../src/scenes/concert/concertHud.data';
import type { HudBox, HudView } from '../../src/scenes/concert/concertHudLayout';
import { concertLeaderSpotOn, pillBox } from '../../src/scenes/concert/concertLeaderSpot';

const VIEWS: Record<string, HudView> = {
  sideways: { left: 0, right: 1280, top: 0, bottom: 720, portrait: false },
  wide: { left: -140, right: 1420, top: 0, bottom: 720, portrait: false },
  phone: { left: 280, right: 1000, top: -280, bottom: 1000, portrait: true },
  tall: { left: 280, right: 1000, top: -420, bottom: 1140, portrait: true },
  tablet: { left: 120, right: 1160, top: 0, bottom: 1280, portrait: true },
};

function overlap(a: HudBox, b: HudBox): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

describe('the caged bandleader stands clear of the page pill', () => {
  for (const [name, v] of Object.entries(VIEWS)) {
    it(`is under the pill's corner and on screen: ${name}`, () => {
      const spot = concertLeaderSpotOn(v);
      const cage: HudBox = {
        x: spot.x - spot.cageWidth / 2,
        y: spot.footY - spot.cageHeight,
        width: spot.cageWidth,
        height: spot.cageHeight,
      };
      expect(overlap(cage, pillBox(v))).toBe(false);
      expect(cage.x).toBeGreaterThanOrEqual(v.left);
      expect(cage.y + cage.height).toBeLessThanOrEqual(v.bottom);
      // The pause button is at the top right: the cage is far from it.
      expect(cage.x + cage.width).toBeLessThan(v.right - 160);
      // A third bigger than the first HUD cage (96 px).
      expect(spot.cageHeight).toBeGreaterThanOrEqual(96 * 1.3 - 1);
      expect(spot.cageHeight).toBe(LEADER_CAGE_H);
    });
  }

  it('is never smaller than 150 x 110', () => {
    for (const v of Object.values(VIEWS)) {
      const pill = pillBox(v);
      expect(pill.width).toBeGreaterThanOrEqual(PILL_SIDEWAYS.width);
      expect(pill.height).toBeGreaterThanOrEqual(PILL_SIDEWAYS.height);
    }
  });
});
