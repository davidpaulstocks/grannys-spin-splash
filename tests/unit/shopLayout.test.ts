import { describe, expect, it } from 'vitest';

import {
  FRAME_MAX_STRETCH,
  frameFit,
  shopLayout,
  type ShopView,
} from '../../src/scenes/shop/shopLayout';

const upright = (height: number): ShopView => ({
  left: 280,
  right: 1000,
  top: (720 - height) / 2,
  height,
  portrait: true,
});

interface Box {
  readonly name: string;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
const box = (name: string, x: number, y: number, w: number, h: number): Box => ({
  name,
  left: x - w / 2,
  right: x + w / 2,
  top: y - h / 2,
  bottom: y + h / 2,
});
const overlap = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe('the Shop sideways', () => {
  it('is where it has always been', () => {
    const at = shopLayout({ left: 0, right: 1280, top: 0, height: 720, portrait: false });
    expect(at.vault).toEqual({ x: 104, y: 50 });
    expect(at.stage).toEqual({ x: 640, y: 365 });
    expect(at.grannySelector).toEqual({ x: 150, y: 365 });
    expect(at.talentCard).toEqual({ x: 150, y: 540 });
    expect(at.gunSelector).toEqual({ x: 1130, y: 365 });
    expect(at.gunCard).toEqual({ x: 1130, y: 598 });
    expect(at.rack).toEqual({ x: 640, y: 590 });
    expect([at.done, at.ad]).toEqual([
      { x: 470, y: 678 },
      { x: 830, y: 678 },
    ]);
    expect(at.buttonMinWidth).toBe(340);
  });
});

describe.each([1280, 1560])('the Shop upright on a %i-tall view', (height) => {
  const v = upright(height);
  const at = shopLayout(v);
  // Sizes from the components: the stage 680x340, a selector 210x232, the talent card 210x104, the
  // gun card 230x200, the rack six 96x92 cells with an arrow each side, a button 300x77, the title 330x120.
  const boxes: Box[] = [
    box('vault', at.vault.x, at.vault.y, 150, 52),
    box('stage', at.stage.x, at.stage.y, 680, 340),
    box('granny selector', at.grannySelector.x, at.grannySelector.y, 210, 232),
    box('talent card', at.talentCard.x, at.talentCard.y, 210, 104),
    box('gun selector', at.gunSelector.x, at.gunSelector.y, 210, 232),
    box('gun card', at.gunCard.x, at.gunCard.y, 230, 200),
    box('rack', at.rack.x, at.rack.y, 6 * 96 + 2 * 44, 92),
    box('done', at.done.x, at.done.y + 6, at.buttonMinWidth, 77),
    box('ad', at.ad.x, at.ad.y + 6, at.buttonMinWidth, 77),
  ];

  it('keeps every piece on the screen', () => {
    const bottom = v.top + v.height;
    for (const b of boxes) {
      expect(b.left, b.name).toBeGreaterThanOrEqual(v.left + 8);
      expect(b.right, b.name).toBeLessThanOrEqual(v.right - 8);
      expect(b.top, b.name).toBeGreaterThanOrEqual(v.top + 8);
      expect(b.bottom, b.name).toBeLessThanOrEqual(bottom - 8);
    }
  });

  it('lets nothing overlap', () => {
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i] as Box;
        const b = boxes[j] as Box;
        expect(overlap(a, b), `${a.name} over ${b.name}`).toBe(false);
      }
    }
  });

  it('puts the title above the stage', () => {
    expect(at.titleY + 60).toBeLessThanOrEqual(at.stage.y - 170);
  });
});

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
