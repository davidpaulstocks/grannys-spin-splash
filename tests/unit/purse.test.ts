import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';

import { PURSE } from '../../src/scenes/carnival/purse/purse.data';
import { CHEST_STATES, chestState } from '../../src/scenes/carnival/purse/purseArtLoad';
import {
  bagLook,
  changedChars,
  drainShare,
  easeToward,
  hopAt,
  moneyText,
  readyPulse,
  rollDown,
} from '../../src/scenes/carnival/purse/purseRules';
import {
  purseLayout,
  purseRect,
  launcherLayout,
  collectionRect,
  heartsRect,
} from '../../src/scenes/carnival/hud/hudLayout';
import { viewSizeFor } from '../../src/utils/view';

// These pin the second bar's layout (the gold bar under the hearts): the one bar is off for them.
beforeAll(() => forceOnebar(false));
afterAll(() => forceOnebar(null));

describe('money is never more than five characters', () => {
  it('writes small sums whole and big ones compactly', () => {
    expect(moneyText(950)).toBe('950');
    expect(moneyText(12_400)).toBe('12.4K');
    expect(moneyText(1_200_000)).toBe('1.2M');
    expect(moneyText(3_400_000_000)).toBe('3.4B');
    expect(moneyText(-5)).toBe('0');
    for (const v of [0, 9, 999, 9_999, 99_999, 123_456, 999_999, 12_345_678, 987_654_321, 1e12])
      expect(moneyText(v).length, String(v)).toBeLessThanOrEqual(PURSE.maxChars);
  });
});

describe('the shown number', () => {
  it('eases toward the gold held and snaps when close', () => {
    const a = easeToward(0, 1000, 16);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(1000);
    let v = 0;
    for (let i = 0; i < 120; i++) v = easeToward(v, 1000, 16);
    expect(v).toBe(1000);
  });
  it('rolls down smoothly from the gold before to the gold after', () => {
    expect(rollDown(5000, 1200, 0)).toBe(5000);
    expect(rollDown(5000, 1200, 1)).toBe(1200);
    expect(rollDown(5000, 1200, 0.5)).toBe(3100);
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => rollDown(5000, 1200, t));
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeLessThanOrEqual(steps[i - 1] ?? 0);
  });
  it('hops only the characters that changed, read from the right', () => {
    expect(changedChars('1,234', '1,239')).toEqual([false, false, false, false, true]);
    expect(changedChars('999', '1,000')).toEqual([true, true, true, true, true]);
    expect(hopAt(PURSE.hopMs / 2)).toBeCloseTo(-PURSE.hopPx);
    expect(hopAt(PURSE.hopMs)).toBe(0);
  });
  it('drains the bar from full to what is left', () => {
    expect(drainShare(0.2, 0)).toBe(1);
    expect(drainShare(0.2, 1)).toBeCloseTo(0.2);
    expect(drainShare(0.2, 0.5)).toBeCloseTo(0.6);
  });
});

describe('the money bag', () => {
  it('bulges with the bar, trembles near full and shakes at READY', () => {
    const empty = bagLook(0, 0, Infinity, false);
    const full = bagLook(1, 100, Infinity, false);
    expect(empty.sx).toBe(1);
    expect(full.sx).toBeCloseTo(1 + PURSE.bulgeW);
    expect(full.sy).toBeCloseTo(1 + PURSE.bulgeH);
    expect(empty.peek).toBe(false);
    expect(full.peek).toBe(true);
    expect(Math.abs(bagLook(0.5, 31, Infinity, false).rot)).toBe(0);
    expect(Math.abs(bagLook(1, 17, Infinity, true).rot)).toBeGreaterThan(PURSE.tremble);
  });
  it('jiggles as a coin lands and deflates while it pays', () => {
    expect(bagLook(0.5, 0, 0, false).sx).toBeGreaterThan(bagLook(0.5, 0, Infinity, false).sx);
    expect(bagLook(0.5, 0, Infinity, false, 0.5).sx).toBeLessThan(
      bagLook(0.5, 0, Infinity, false).sx,
    );
  });
  it('pulses at READY and never shrinks for it', () => {
    for (const t of [0, 40, 100, 200, 333]) expect(readyPulse(t)).toBeGreaterThanOrEqual(1);
  });
});

describe('the money row in the HUD', () => {
  for (const [w, h] of [
    [414, 896],
    [390, 844],
    [360, 640],
    [1280, 720],
    [820, 1180],
  ] as const) {
    it(`${w}x${h}: the bag under the bar, the price under the ring, the collection clear of the hearts`, () => {
      const s = viewSizeFor(w, h, true);
      const v = {
        left: (1280 - s.width) / 2,
        right: (1280 + s.width) / 2,
        top: (720 - s.height) / 2,
        portrait: s.portrait,
      };
      const l = launcherLayout(v);
      const p = purseLayout(v);
      const r = purseRect(v);
      expect(p.y).toBeGreaterThan(l.ringY + l.ringR);
      expect(p.bagX).toBeGreaterThanOrEqual(l.barLeft);
      expect(p.bagX).toBeLessThan(l.barLeft + l.barW / 2);
      expect(Math.abs(p.tagX - l.ringX)).toBeLessThan(l.ringR);
      expect(r.x + r.w).toBeLessThanOrEqual(v.right);
      // Five characters of the number at displayM (about 20 px each) end before the price tag (about 66 px half width).
      expect(p.numberX + 5 * 20).toBeLessThan(p.tagX - 60);
      const c = collectionRect(v);
      expect(c.x + c.w).toBeLessThan(heartsRect(v, 4).x);
    });
  }
});

describe('the painted chest', () => {
  it('swaps state by how full the bar is: shut, ajar, open, overflowing, overflowing with bars and a bag', () => {
    expect([0, 0.19, 0.2, 0.44, 0.45, 0.69, 0.7, 0.89, 0.9, 1].map((s) => chestState(s))).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3, 4, 4,
    ]);
    expect(chestState(0.1, true)).toBe(CHEST_STATES.length - 1);
  });
  it('has five states on one canvas, so a swap never jumps', () => {
    const sizes = new Set(CHEST_STATES.map((f) => `${f.w}x${f.h}`));
    expect(sizes.size).toBe(1);
    expect(CHEST_STATES.map((f) => f.key)).toEqual([
      'purse_chest_1',
      'purse_chest_2',
      'purse_chest_3',
      'purse_chest_4',
      'purse_chest_5',
    ]);
  });
});
