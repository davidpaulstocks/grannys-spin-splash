import { describe, expect, it } from 'vitest';

import { GRAMOPHONE_BOB_PX, GRAMOPHONE_SIZE } from '../../src/scenes/concert/gramophone.data';
import {
  keepOuts,
  laneAlpha,
  laneBox,
  laneEdges,
  laneX,
  laneY,
} from '../../src/scenes/concert/gramophoneLane';
import {
  concertHudLayout,
  type HudBox,
  type HudView,
} from '../../src/scenes/concert/concertHudLayout';
import { aimBox, growBoxToTargets } from '../../src/utils/softAim';

const VIEWS: Record<string, HudView> = {
  '1280x720': { left: 0, right: 1280, top: 0, bottom: 720, portrait: false },
  '414x896': { left: 0, right: 720, top: -170, bottom: 1110, portrait: true },
  '896x414': { left: -160, right: 1440, top: 0, bottom: 720, portrait: false },
};

const hits = (a: HudBox, b: HudBox): boolean =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

describe('the gramophone lane', () => {
  for (const [name, v] of Object.entries(VIEWS)) {
    const size = GRAMOPHONE_SIZE * 1.5;
    const band = concertHudLayout(v).bandBottom;
    const top = { y: band + 60, r: 40 };
    const y = laneY(band, size, top);

    it(`${name}: stays out of the cage, pill and pause button, and below the band`, () => {
      const lane = laneEdges(v, size, y, GRAMOPHONE_BOB_PX);
      const box = laneBox(lane, y, size, GRAMOPHONE_BOB_PX);
      expect(box.y).toBeGreaterThanOrEqual(band);
      for (const k of keepOuts(v)) expect(hits(box, k)).toBe(false);
    });

    it(`${name}: is never more than half a row above the top row`, () => {
      expect(y).toBeGreaterThanOrEqual(top.y - top.r);
    });

    it(`${name}: every port spot lies inside the grown aim box`, () => {
      const lane = laneEdges(v, size, y, GRAMOPHONE_BOB_PX);
      const spinners = [0, 1, 2, 3].map((i) => ({
        id: i,
        x: v.left + 200 + i * 100,
        y: top.y,
        r: top.r,
      }));
      const base = aimBox(spinners, 1);
      const spots = [0, 0.5, 1].map((t) => ({ x: laneX(t, lane), y, aimRadius: 60 }));
      const box = growBoxToTargets(base, spots);
      for (const s of spots) {
        expect(s.x).toBeGreaterThanOrEqual(box?.left ?? 1e9);
        expect(s.x).toBeLessThanOrEqual(box?.right ?? -1e9);
        expect(s.y).toBeGreaterThanOrEqual(box?.top ?? 1e9);
        expect(s.y).toBeLessThanOrEqual(box?.bottom ?? -1e9);
      }
    });
  }

  it('fades at both ends of its float', () => {
    expect(laneAlpha(0)).toBe(0);
    expect(laneAlpha(0.5)).toBe(1);
    expect(laneAlpha(1)).toBe(0);
  });

  it('grows a box to a target above the top row and leaves null alone', () => {
    const base = { left: 0, top: 100, right: 400, bottom: 300 };
    expect(growBoxToTargets(base, [{ x: 200, y: 50, aimRadius: 30 }])?.top).toBe(20);
    expect(growBoxToTargets(null, [{ x: 1, y: 1, aimRadius: 1 }])).toBeNull();
  });
});
