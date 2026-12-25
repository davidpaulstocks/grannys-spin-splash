import { describe, expect, it } from 'vitest';

import { hudRects, type HudRect } from '../../src/scenes/carnival/hud/hudLayout';
import { PICK } from '../../src/scenes/carnival/pick/pick.data';
import { cardAt, pickLayout, type PickView } from '../../src/scenes/carnival/pick/pickLayout';
import { viewSizeFor } from '../../src/utils/view';

/** Three upright phones, a desktop (also Poki's 640x360 and 836x470, all 16:9), and an upright tablet. */
const SCREENS: readonly (readonly [number, number])[] = [
  [414, 896],
  [390, 844],
  [360, 640],
  [1280, 720],
  [640, 360],
  [820, 1180],
];

function viewOf(w: number, h: number): PickView {
  const s = viewSizeFor(w, h, true);
  return {
    left: (1280 - s.width) / 2,
    right: (1280 + s.width) / 2,
    top: (720 - s.height) / 2,
    portrait: s.portrait,
    width: s.width,
    height: s.height,
  };
}

const overlaps = (a: HudRect, b: HudRect, air = 0): boolean =>
  a.x < b.x + b.w + air && b.x < a.x + a.w + air && a.y < b.y + b.h + air && b.y < a.y + a.h + air;

describe('the pick cards: big, on screen, clear of the HUD', () => {
  for (const [w, h] of SCREENS) {
    const v = viewOf(w, h);
    const L = pickLayout(v);
    it(`${w}x${h}: two cards side by side, inside the view, not touching`, () => {
      const [a, b] = L.cards;
      expect(overlaps(a, b)).toBe(false);
      for (const c of [a, b, L.timer]) {
        expect(c.x).toBeGreaterThanOrEqual(v.left);
        expect(c.x + c.w).toBeLessThanOrEqual(v.right);
        expect(c.y).toBeGreaterThanOrEqual(v.top);
        expect(c.y + c.h).toBeLessThanOrEqual(v.top + v.height);
      }
      expect(a.y).toBe(b.y);
    });
    it(`${w}x${h}: cards are big (at least 220 wide and ${PICK.minCardH} tall)`, () => {
      for (const c of L.cards) {
        expect(c.w).toBeGreaterThanOrEqual(220);
        expect(c.h).toBeGreaterThanOrEqual(PICK.minCardH);
      }
    });
    it(`${w}x${h}: neither card nor the bar overlaps a HUD box (hearts, cage, pause, launcher, purse)`, () => {
      for (const r of hudRects(v)) {
        for (const c of [...L.cards, L.timer]) expect(overlaps(c, r.rect), r.name).toBe(false);
      }
    });
  }
});

describe('cardAt', () => {
  const L = pickLayout(viewOf(1280, 720));
  const [a, b] = L.cards;
  it('finds the card under a press, with a little slop, and nothing between or outside', () => {
    expect(cardAt(L.cards, a.x + a.w / 2, a.y + a.h / 2)).toBe(0);
    expect(cardAt(L.cards, b.x + b.w / 2, b.y + 5)).toBe(1);
    expect(cardAt(L.cards, a.x - PICK.slopPx + 1, a.y + 20)).toBe(0);
    expect(cardAt(L.cards, (a.x + a.w + b.x) / 2, a.y + a.h / 2)).toBeNull();
    expect(cardAt(L.cards, a.x + 20, a.y - 40)).toBeNull();
    expect(cardAt(L.cards, 5, 700)).toBeNull();
  });
});
