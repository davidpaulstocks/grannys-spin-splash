import { afterEach, describe, expect, it } from 'vitest';

import { BUY_SAFE_MARGIN } from '../../src/scenes/concert/buyBarLayout';
import { SLOT_MIN } from '../../src/scenes/concert/wallBuy/wallBuy.data';
import {
  ghostZoneRadius,
  usingMouse,
  rectsOverlap,
  wallBuyLayout,
} from '../../src/scenes/concert/wallBuy/wallBuyRules';
import type { DeviceFacts } from '../../src/ui/touchControls';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => setViewWidth(DESIGN_WIDTH));

const DESKTOP: DeviceFacts = {
  handheldOs: false,
  touchPoints: 0,
  coarsePointer: false,
  width: 1280,
  height: 720,
};

describe('which pointer is in use', () => {
  it('a mouse on a desktop is, a finger or a handheld is not', () => {
    expect(usingMouse(DESKTOP, false)).toBe(true);
    expect(usingMouse(DESKTOP, true)).toBe(false);
    expect(usingMouse({ ...DESKTOP, handheldOs: true }, false)).toBe(false);
    expect(usingMouse({ ...DESKTOP, touchPoints: 5, coarsePointer: true }, false)).toBe(false);
    // A touchscreen laptop with a fine main pointer is a mouse while the mouse is in use.
    expect(usingMouse({ ...DESKTOP, touchPoints: 5 }, false)).toBe(true);
  });

  it('the ghost seat hit area is snug for a mouse and generous for a finger', () => {
    expect(ghostZoneRadius(60, true)).toBeLessThan(ghostZoneRadius(60, false));
    expect(ghostZoneRadius(60, false)).toBeGreaterThanOrEqual(100);
  });
});

describe('the wall layout, for every device', () => {
  for (const [width, height, portrait] of [
    [1280, 720, false],
    [1560, 720, false],
    [720, 1280, true],
  ] as const) {
    it(`has nothing overlapping at ${width}x${height}`, () => {
      setViewSize({ width, height, portrait });
      const layout = wallBuyLayout();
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
    });

    it(`gives the rig a generous finger target at ${width}x${height}`, () => {
      setViewSize({ width, height, portrait });
      const { rig } = wallBuyLayout();
      expect(rig.width).toBeGreaterThanOrEqual(96);
      expect(rig.height).toBeGreaterThanOrEqual(96);
    });
  }
});
