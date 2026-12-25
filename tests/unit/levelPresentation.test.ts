import { describe, expect, it } from 'vitest';

import {
  gainText,
  giftGain,
  heldGifts,
  segmentFill,
} from '../../src/scenes/carnival/level/levelGain';
import {
  levelBarLayout,
  segmentSpans,
} from '../../src/scenes/carnival/level/levelLayout';
import { rippleDelays } from '../../src/scenes/carnival/level/levelWashRules';
import { hudRects, type HudRect } from '../../src/scenes/carnival/hud/hudLayout';
import { viewSizeFor } from '../../src/utils/view';

const overlap = (a: HudRect, b: HudRect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the level-up shows a number, not words', () => {
  it('counts up to a solid gain for each power', () => {
    expect(giftGain(2)).toEqual({ gift: 'size', value: 30, suffix: '%' });
    expect(giftGain(3)).toEqual({ gift: 'reload', value: 15, suffix: '%' });
    expect(giftGain(4)).toEqual({ gift: 'pierce', value: 1, suffix: '' });
    expect(giftGain(7).gift).toBe('ricochet');
    for (let l = 2; l < 30; l++) expect(giftGain(l).value).toBeGreaterThan(0);
  });
  it('reads +0% to +30% as it counts', () => {
    const g = giftGain(2);
    expect(gainText(g, 0)).toBe('+0%');
    expect(gainText(g, 0.5)).toBe('+15%');
    expect(gainText(g, 1)).toBe('+30%');
    expect(gainText(giftGain(4), 1)).toBe('+1');
  });
});

describe('the row of powers held', () => {
  it('has one icon per kind with a count, in the order first given, never more than five', () => {
    expect(heldGifts(1)).toEqual([]);
    expect(heldGifts(5)).toEqual([
      { gift: 'size', count: 2 },
      { gift: 'reload', count: 1 },
      { gift: 'pierce', count: 1 },
    ]);
    expect(heldGifts(40).length).toBeLessThanOrEqual(5);
  });
});

describe('the meter reads as steps', () => {
  it('lights whole steps and fills the next one', () => {
    expect(segmentFill(0, 5)).toEqual({ lit: 0, part: 0 });
    expect(segmentFill(0.5, 5).lit).toBe(2);
    expect(segmentFill(0.5, 5).part).toBeCloseTo(0.5);
    expect(segmentFill(1, 5)).toEqual({ lit: 5, part: 0 });
  });
});

describe('the wash runs out from the icon', () => {
  it('reaches the nearest first and the farthest by the cap', () => {
    const d = rippleDelays(
      [
        { x: 10, y: 0 },
        { x: 3000, y: 0 },
        { x: 300, y: 0 },
      ],
      { x: 0, y: 0 },
      1500,
      650,
    );
    expect(d[0]).toBeLessThan(d[2] as number);
    expect(d[1]).toBe(650);
  });
});

describe('the steps on screen', () => {
  for (const [w, h] of [
    [414, 896],
    [390, 844],
    [360, 640],
    [1280, 720],
    [640, 360],
    [820, 1180],
  ] as const) {
    it(`fit and stay clear of the HUD at ${w}x${h}`, () => {
      const s = viewSizeFor(w, h, true);
      const v = {
        left: (1280 - s.width) / 2,
        right: (1280 + s.width) / 2,
        top: (720 - s.height) / 2,
        portrait: s.portrait,
      };
      for (const slots of [3, 4]) {
        const bar = levelBarLayout(v, slots);
        for (const sp of segmentSpans(bar)) expect(sp.w).toBeGreaterThan(12);
        // The row of powers held under the bar is gone (2026-12-25): the bar itself must stay clear.
        for (const r of hudRects(v, slots))
          expect(overlap(bar.rect, r.rect), `${r.name} at ${w}x${h}`).toBe(false);
        expect(bar.showIcon).toBe(false);
      }
    });
  }
});
