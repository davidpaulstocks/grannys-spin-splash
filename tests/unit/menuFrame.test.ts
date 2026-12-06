import { describe, expect, it } from 'vitest';

import {
  BACK_DIAMETER,
  MIN_TAP,
  TOP_CLEAR_UPRIGHT,
  menuBottom,
  menuTop,
  pickerFrame,
  type MenuView,
  type PickerSpec,
} from '../../src/ui/menu/menuFrame';

/** The view for a screen `width` x `height` logical px, as utils/view.ts gives it. */
function viewOf(width: number, height: number): MenuView {
  return {
    left: (1280 - width) / 2,
    right: (1280 + width) / 2,
    top: (720 - height) / 2,
    bottom: (720 + height) / 2,
    portrait: height > width,
  };
}

const SCREENS: readonly [string, MenuView][] = [
  ['a small upright phone or tablet', viewOf(720, 1280)],
  ['a tall upright phone', viewOf(720, 1560)],
  ['a desktop or tablet sideways', viewOf(1280, 720)],
  ['a long phone sideways', viewOf(1560, 720)],
];

const SPECS: readonly [string, PickerSpec][] = [
  [
    'guns',
    { heroUprightHeight: 500, minTile: 180, tileHeightUpright: 190, tileHeightSideways: 170 },
  ],
  [
    'worlds',
    { heroUprightHeight: 640, minTile: 300, tileHeightUpright: 220, tileHeightSideways: 200 },
  ],
  [
    'grannies',
    { heroUprightHeight: 500, minTile: 180, tileHeightUpright: 330, tileHeightSideways: 260 },
  ],
];

describe('the frame every picker shares', () => {
  it('keeps the top of an upright phone clear, and a small margin sideways', () => {
    const upright = viewOf(720, 1560);
    expect(menuTop(upright)).toBe(upright.top + TOP_CLEAR_UPRIGHT);
    expect(menuBottom(upright)).toBeLessThan(upright.bottom);
    expect(menuTop(viewOf(1280, 720))).toBeLessThan(TOP_CLEAR_UPRIGHT);
  });

  for (const [screen, v] of SCREENS) {
    for (const [name, spec] of SPECS) {
      it(`lays out ${name} on ${screen} inside the screen, with nothing overlapping`, () => {
        const f = pickerFrame(v, spec);
        const boxes = [f.hero, f.grid];
        for (const box of boxes) {
          expect(box.x).toBeGreaterThanOrEqual(v.left);
          expect(box.x + box.width).toBeLessThanOrEqual(v.right);
          expect(box.y).toBeGreaterThanOrEqual(menuTop(v) + BACK_DIAMETER);
          expect(box.y + box.height).toBeLessThanOrEqual(menuBottom(v) + 0.001);
        }
        const apart = v.portrait
          ? f.grid.y >= f.hero.y + f.hero.height
          : f.grid.x >= f.hero.x + f.hero.width;
        expect(apart).toBe(true);
        // The back button is whole, on screen and under the clear strip.
        expect(f.back.x - BACK_DIAMETER / 2).toBeGreaterThanOrEqual(v.left);
        expect(f.back.y - BACK_DIAMETER / 2).toBeGreaterThanOrEqual(menuTop(v));
        expect(f.pill.x).toBeLessThan(v.right);
      });

      it(`gives ${name} on ${screen} big tiles and room to see more than one row`, () => {
        const f = pickerFrame(v, spec);
        expect(f.columns).toBeGreaterThanOrEqual(2);
        expect(f.tileWidth).toBeGreaterThanOrEqual(spec.minTile);
        expect(f.tileWidth).toBeGreaterThanOrEqual(MIN_TAP);
        expect(f.tileHeight).toBeGreaterThanOrEqual(MIN_TAP);
        expect(f.columns * f.tileWidth + (f.columns - 1) * f.gap).toBeCloseTo(f.grid.width);
        expect(f.grid.height).toBeGreaterThan(f.tileHeight * 1.2);
      });
    }
  }

  it('puts three guns across on an upright phone and more across on a wide screen', () => {
    const guns: PickerSpec = {
      heroUprightHeight: 500,
      minTile: 180,
      tileHeightUpright: 190,
      tileHeightSideways: 170,
    };
    expect(pickerFrame(viewOf(720, 1280), guns).columns).toBe(3);
    expect(pickerFrame(viewOf(1560, 720), guns).columns).toBeGreaterThan(
      pickerFrame(viewOf(1280, 720), guns).columns,
    );
  });
});
