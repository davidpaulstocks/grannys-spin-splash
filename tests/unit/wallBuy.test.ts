import { afterEach, describe, expect, it } from 'vitest';

import { BUY_SAFE_MARGIN } from '../../src/scenes/concert/buyBarLayout';
import { ghostSpot } from '../../src/scenes/concert/ghostSeatRules';
import { gigWallArea } from '../../src/scenes/game/gigLayout';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { BUBBLE_RADIUS, SLOT_MIN } from '../../src/scenes/concert/wallBuy/wallBuy.data';
import {
  circleHitsRect,
  circlesOverlap,
  ghostZoneRadius,
  mouseBuying,
  rectsOverlap,
  wallBuyLayout,
} from '../../src/scenes/concert/wallBuy/wallBuyRules';
import type { DeviceFacts } from '../../src/ui/touchControls';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

const DEFAULT_AREA = { x: 120, y: 140, width: 1040, height: 340 };

afterEach(() => setViewWidth(DESIGN_WIDTH));

const DESKTOP: DeviceFacts = {
  handheldOs: false,
  touchPoints: 0,
  coarsePointer: false,
  width: 1280,
  height: 720,
};

describe('who buys on the wall', () => {
  it('a mouse on a desktop does, a finger or a handheld does not', () => {
    expect(mouseBuying(DESKTOP, false)).toBe(true);
    expect(mouseBuying(DESKTOP, true)).toBe(false);
    expect(mouseBuying({ ...DESKTOP, handheldOs: true }, false)).toBe(false);
    expect(mouseBuying({ ...DESKTOP, touchPoints: 5, coarsePointer: true }, false)).toBe(false);
    // A touchscreen laptop with a fine main pointer still buys on the wall while the mouse is in use.
    expect(mouseBuying({ ...DESKTOP, touchPoints: 5 }, false)).toBe(true);
  });

  it('the ghost seat hit area is snug for a mouse and generous for a finger', () => {
    expect(ghostZoneRadius(60, true)).toBeLessThan(ghostZoneRadius(60, false));
    expect(ghostZoneRadius(60, false)).toBeGreaterThanOrEqual(100);
  });
});

describe('the mouse-mode layout', () => {
  for (const [width, height] of [
    [1280, 720],
    [1560, 720],
  ] as const) {
    it(`has nothing overlapping at ${width}x${height}`, () => {
      setViewSize({ width, height, portrait: false });
      for (const world of WORLD_DEFS)
        for (const seated of [3, 8, 12, 20]) {
          const area = gigWallArea(world.wallArea ?? DEFAULT_AREA);
          const spot = ghostSpot(area, seated);
          const layout = wallBuyLayout(spot);
          const rects = [...Object.values(layout.slots), layout.chip];
          for (let i = 0; i < rects.length; i++) {
            const a = rects[i];
            if (!a) continue;
            expect(rectsOverlap(a, layout.rig)).toBe(false);
            expect(a.width).toBeGreaterThanOrEqual(SLOT_MIN);
            expect(a.x).toBeGreaterThanOrEqual(view.left + BUY_SAFE_MARGIN);
            expect(a.y + a.height).toBeLessThanOrEqual(view.bottom);
            for (const b of rects.slice(i + 1)) if (b) expect(rectsOverlap(a, b)).toBe(false);
          }
          const bubble = layout.bubble;
          expect(bubble).not.toBeNull();
          if (!bubble) continue;
          expect(bubble.r).toBe(BUBBLE_RADIUS);
          expect(circleHitsRect(bubble, layout.rig)).toBe(false);
          for (const r of rects) if (r) expect(circleHitsRect(bubble, r)).toBe(false);
          const zone = { x: spot.x, y: spot.y, r: ghostZoneRadius(spot.radius, true) };
          expect(circlesOverlap(bubble, zone)).toBe(false);
          expect(bubble.x - bubble.r).toBeGreaterThanOrEqual(view.left);
          expect(bubble.x + bubble.r).toBeLessThanOrEqual(view.right);
        }
    });
  }

  it('has no bubble when the band is full (no ghost seat)', () => {
    expect(wallBuyLayout(null).bubble).toBeNull();
  });
});
