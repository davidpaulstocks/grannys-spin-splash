import { describe, expect, it } from 'vitest';

import { heartsRect, pauseRect, type HudRect } from '../../src/scenes/carnival/hud/hudLayout';
import {
  BANNER,
  bannerParts,
  bannerWidth,
  bannerSpot,
} from '../../src/scenes/carnival/progress/stickers/stickerBannerRules';
import { viewSizeFor } from '../../src/utils/view';

const SCREENS: readonly (readonly [number, number])[] = [
  [414, 896],
  [390, 844],
  [360, 640],
  [1280, 720],
  [820, 1180],
];

function viewOf(
  w: number,
  h: number,
): { left: number; right: number; top: number; portrait: boolean } {
  const s = viewSizeFor(w, h, true);
  return {
    left: (1280 - s.width) / 2,
    right: (1280 + s.width) / 2,
    top: (720 - s.height) / 2,
    portrait: s.portrait,
  };
}

const overlaps = (a: HudRect, b: HudRect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the stickers ride an award ribbon over the top strip, never in the play field', () => {
  for (const [w, h] of SCREENS) {
    const v = viewOf(w, h);
    it(`${w}x${h}: the ribbon is in the hearts' row, inside the view, clear of the pause and the hearts upright`, () => {
      for (const slots of [3, 4]) {
        const s = bannerSpot(v, slots);
        const hearts = heartsRect(v, slots);
        // Its band shares the hearts' row: the top strip, never down among the creatures.
        expect(Math.abs(s.y - (hearts.y + hearts.h / 2))).toBeLessThan(1);
        expect(s.y + s.h / 2).toBeLessThanOrEqual(hearts.y + hearts.h + 1);
        const tail = s.h * BANNER.tailShare;
        const box = { x: s.x - s.w / 2 - tail, y: s.y - s.h / 2, w: s.w + tail * 2, h: s.h };
        expect(box.x).toBeGreaterThanOrEqual(v.left);
        expect(box.x + box.w).toBeLessThanOrEqual(v.right);
        if (v.portrait) {
          expect(s.w).toBeGreaterThan(150);
          expect(overlaps(box, pauseRect(v))).toBe(false);
          expect(overlaps(box, hearts)).toBe(false);
        }
      }
    });
  }

  it('puts the rosette at the left end and the word to its right, inside the ribbon', () => {
    const s = { x: 400, y: 100, w: 320, h: 70 };
    const p = bannerParts(s, true, true);
    expect(p.picX).toBeLessThan(s.x);
    expect(p.wordX).toBeGreaterThan(p.picX);
    expect(p.wordX + p.wordMaxW / 2).toBeLessThanOrEqual(s.x + s.w / 2);
    expect(bannerParts(s, true, false).picX).toBe(s.x);
    expect(bannerParts(s, false, true).wordX).toBe(s.x);
  });

  it('makes the ribbon as long as what it carries, never longer than its spot', () => {
    const s = { x: 400, y: 100, w: 320, h: 70 };
    const medal = bannerWidth(s, true, 0);
    const word = bannerWidth(s, true, 120);
    expect(medal).toBeLessThan(word);
    expect(word).toBeLessThanOrEqual(s.w);
    expect(bannerWidth(s, true, 900)).toBe(s.w);
  });
});
