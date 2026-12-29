import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';

import { HUD } from '../../src/scenes/carnival/hud/hud.data';
import {
  bossRects,
  cageBodyRect,
  cageGroupRect,
  heartPoint,
  heartSlots,
  heartsRect,
  hudRects,
  launcherLayout,
  pauseLayout,
  pauseRect,
  type HudRect,
  type HudView,
} from '../../src/scenes/carnival/hud/hudLayout';
import { PLAY_LINE_SHARE } from '../../src/scenes/carnival/playArea';
import { viewSizeFor } from '../../src/utils/view';

/** The five screens checked: three upright phones, a desktop and an upright tablet (CSS px). */
const SCREENS: readonly (readonly [number, number])[] = [
  [414, 896],
  [390, 844],
  [360, 640],
  [1280, 720],
  [820, 1180],
];
/** Air kept between any two HUD groups, logical px. */
const AIR = 8;
/**
 * The most of the play area above the play line the HUD may cover. It was 18% before the money row
 * (the owner, 2026-12-23: "show the money"): the bag, the gold and the price under the bar add about
 * three points on the shortest phone.
 */
const MAX_SHARE = 0.22;
/** Upright, the top this many logical px are a phone's notch and the browser's bar. */
const NOTCH = 56;

function viewOf(w: number, h: number): HudView & { height: number; width: number } {
  const s = viewSizeFor(w, h, true);
  return {
    left: (1280 - s.width) / 2,
    right: (1280 + s.width) / 2,
    top: (720 - s.height) / 2,
    portrait: s.portrait,
    height: s.height,
    width: s.width,
  };
}

function overlaps(a: HudRect, b: HudRect, air = 0): boolean {
  return (
    a.x < b.x + b.w + air && b.x < a.x + a.w + air && a.y < b.y + b.h + air && b.y < a.y + a.h + air
  );
}

// These pin the second bar's layout (the gold bar under the hearts): the one bar is off for them.
beforeAll(() => forceOnebar(false));
afterAll(() => forceOnebar(null));

describe('the Carnival HUD: three groups, nothing touching', () => {
  for (const [w, h] of SCREENS) {
    const v = viewOf(w, h);
    const playLine =
      v.top + v.height * (v.portrait ? PLAY_LINE_SHARE.portrait : PLAY_LINE_SHARE.landscape);
    for (const slots of [3, 4]) {
      for (const boss of [false, true]) {
        it(`${w}x${h}: ${slots} heart slots${boss ? ', a boss out' : ''}`, () => {
          const rects = hudRects(v, slots, boss);
          rects.forEach((a, i) => {
            // Inside the view, under the notch upright, above the play line and the bottom 40%.
            expect(a.rect.x, a.name).toBeGreaterThanOrEqual(v.left);
            expect(a.rect.x + a.rect.w, a.name).toBeLessThanOrEqual(v.right);
            expect(a.rect.y, a.name).toBeGreaterThanOrEqual(
              v.top + (v.portrait ? NOTCH : 0) - 0.01,
            );
            expect(a.rect.y + a.rect.h, a.name).toBeLessThan(playLine);
            expect(a.rect.y + a.rect.h, a.name).toBeLessThan(v.top + v.height * 0.6);
            for (const b of rects.slice(i + 1)) {
              // The boss's name and bar are one group: they only must not cross.
              const air = a.name.startsWith('boss') && b.name.startsWith('boss') ? 0 : AIR;
              expect(overlaps(a.rect, b.rect, air), `${a.name} x ${b.name}`).toBe(false);
            }
          });
        });
      }
    }
    it(`${w}x${h}: covers at most ${MAX_SHARE * 100}% of the play area`, () => {
      const area = hudRects(v).reduce((n, r) => n + r.rect.w * r.rect.h, 0);
      expect(area / (v.width * (playLine - v.top))).toBeLessThan(MAX_SHARE);
    });
  }

  it('upright, a boss keeps the launcher (live entrance, 2026-12-26) and his bar stands beside the cage', () => {
    const v = viewOf(414, 896);
    expect(hudRects(v, 3, true).map((r) => r.name)).toContain('launcher');
    const bar = bossRects(v).bar;
    expect(bar.x).toBeGreaterThan(cageGroupRect(v).x + cageGroupRect(v).w);
    const land = viewOf(1280, 720);
    expect(hudRects(land, 3, true).map((r) => r.name)).toContain('launcher');
  });

  it('keeps the cage inside its column', () => {
    for (const [w, h] of SCREENS) {
      const v = viewOf(w, h);
      const c = cageBodyRect(v);
      expect(c.x).toBeGreaterThanOrEqual(v.left + HUD.sidePx - 0.5);
      expect(c.x + c.w).toBeLessThanOrEqual(v.left + HUD.sidePx + HUD.cage.columnPx + 0.5);
    }
  });

  it('draws hearts and the launcher big enough to read on a phone (44 CSS px)', () => {
    const v = viewOf(414, 896);
    const css = 414 / v.width;
    expect(heartsRect(v, 3).h * css).toBeGreaterThanOrEqual(43.5);
    expect(launcherLayout(v).ringR * 2 * css).toBeGreaterThanOrEqual(43.5);
    expect(cageGroupRect(v).h * css).toBeGreaterThanOrEqual(88);
  });
});

describe('the pause button', () => {
  it('is tucked in the top-left corner: a face of 36 CSS px (smaller than the old 44: it is a held button, tucked away on purpose) in a zone of about 48 to 52 CSS px, clear of the notch', () => {
    for (const [w, h] of SCREENS) {
      const v = viewOf(w, h);
      const css = w / v.width;
      const scale = !v.portrait ? 1 : css;
      const p = pauseLayout(v);
      expect(p.size * scale, `${w}x${h} face`).toBeGreaterThanOrEqual(35.5);
      expect(p.zone * scale, `${w}x${h} zone`).toBeGreaterThanOrEqual(46);
      // On a phone the zone stays small so taps near it are not eaten (a tablet's is bigger, its screen is).
      if (w < 500) expect(p.zone * scale, `${w}x${h} zone`).toBeLessThanOrEqual(56);
      const z = pauseRect(v);
      expect(z.y).toBeGreaterThanOrEqual(v.top + (v.portrait ? NOTCH : 0));
      // Tucked: within about 12 CSS px of the left edge and the top line.
      expect((z.x - v.left) * scale, `${w}x${h} margin`).toBeGreaterThanOrEqual(7);
      if (w < 500) expect((z.x - v.left) * scale, `${w}x${h} margin`).toBeLessThanOrEqual(12);
    }
  });
});

describe('heart slots are the lives that can be held', () => {
  it('shows three, never an empty fourth, and a fourth only while it holds a heart', () => {
    expect(heartSlots(3, 3)).toBe(3);
    expect(heartSlots(1, 3)).toBe(3);
    expect(heartSlots(3, 4)).toBe(3);
    expect(heartSlots(2, 4)).toBe(3);
    expect(heartSlots(4, 4)).toBe(4);
    expect(heartSlots(0, 3)).toBe(3);
  });

  it('fills from the left and hugs the right edge', () => {
    const v = viewOf(1280, 720);
    const last = heartPoint(v, 2, 3);
    expect(last.x + HUD.hearts.sizePx.landscape / 2).toBeCloseTo(v.right - HUD.sidePx);
    expect(heartPoint(v, 0, 3).x).toBeLessThan(last.x);
    expect(heartPoint(v, 3, 4).x).toBeCloseTo(last.x);
  });
});
