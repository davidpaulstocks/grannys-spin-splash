import { describe, expect, it } from 'vitest';

import { HUD_HEIGHT_SHARE } from '../../src/scenes/concert/concertHud.data';
import {
  concertHudLayout,
  type HudBox,
  type HudView,
} from '../../src/scenes/concert/concertHudLayout';
import { IncomeMeter, prizeText, rateText } from '../../src/scenes/concert/concertHudRules';

const VIEWS: Record<string, HudView> = {
  sideways: { left: 0, right: 1280, top: 0, bottom: 720, portrait: false },
  wide: { left: -140, right: 1420, top: 0, bottom: 720, portrait: false },
  phone: { left: 280, right: 1000, top: -280, bottom: 1000, portrait: true },
  tall: { left: 280, right: 1000, top: -420, bottom: 1140, portrait: true },
  tablet: { left: 120, right: 1160, top: 0, bottom: 1280, portrait: true },
};

function overlap(a: HudBox, b: HudBox): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

describe('concertHudLayout', () => {
  for (const [name, v] of Object.entries(VIEWS)) {
    it(`stays in the top 12% and on screen: ${name}`, () => {
      const l = concertHudLayout(v);
      const limit = v.top + (v.bottom - v.top) * HUD_HEIGHT_SHARE;
      expect(l.bandBottom).toBeCloseTo(limit);
      for (const b of [l.cage, l.prizeBox, l.bankBox]) {
        expect(b.y).toBeGreaterThanOrEqual(v.top);
        expect(b.y + b.height).toBeLessThanOrEqual(limit + 0.001);
        expect(b.x).toBeGreaterThanOrEqual(v.left);
        expect(b.x + b.width).toBeLessThanOrEqual(v.right);
      }
      expect(l.rate.y).toBeLessThanOrEqual(limit);
    });

    it(`has no part on another: ${name}`, () => {
      const l = concertHudLayout(v);
      expect(overlap(l.cage, l.prizeBox)).toBe(false);
      expect(overlap(l.cage, l.bankBox)).toBe(false);
      expect(overlap(l.prizeBox, l.bankBox)).toBe(false);
      const [a, , c] = l.padlocks;
      expect(a.x).toBeGreaterThan(l.cage.x + l.cage.width);
      expect(c.x).toBeLessThan(l.bankBox.x);
      if (v.portrait) {
        // Upright the padlock row sits above the prize strip.
        expect(a.y + l.padlockSize.height / 2).toBeLessThanOrEqual(l.prizeBox.y + 0.001);
      } else {
        // Sideways (a low band) the prize strip follows the padlocks in one row.
        expect(c.x + l.padlockSize.width / 2).toBeLessThanOrEqual(l.prizeBox.x + 0.001);
      }
    });
  }

  it('keeps the upright top strip clear', () => {
    const l = concertHudLayout(VIEWS.phone as HudView);
    expect(l.cage.y).toBeGreaterThanOrEqual(-280 + 56);
  });
});

describe('IncomeMeter and the words', () => {
  it('rises toward the real rate and ignores a spend', () => {
    const m = new IncomeMeter();
    let coins = 0;
    for (let i = 0; i < 300; i += 1) {
      coins += 1;
      m.feed(coins, 100);
    }
    expect(m.rate).toBeGreaterThan(8);
    expect(m.rate).toBeLessThan(10.5);
    const before = m.rate;
    m.feed(coins - 500, 100);
    expect(m.rate).toBeLessThan(before);
    expect(m.rate).toBeGreaterThan(0);
  });

  it('words', () => {
    expect(rateText(0)).toBe('');
    expect(rateText(12.4)).toBe('+12/s');
    expect(prizeText(0)).toBe('!');
    expect(prizeText(3)).toBe('3');
  });
});

import {
  PROMISE_FLASH_MS,
  PROMISE_GUST_FROM_MS,
} from '../../src/scenes/concert/concertOpening.data';
import { gustProgress, promiseDue, promisePhase } from '../../src/scenes/concert/promiseFlashRules';

describe('promise flash timeline', () => {
  it('runs flash, gust, done', () => {
    expect(promisePhase(0)).toBe('flash');
    expect(promisePhase(PROMISE_GUST_FROM_MS)).toBe('gust');
    expect(promisePhase(PROMISE_FLASH_MS)).toBe('done');
    expect(gustProgress(0)).toBe(0);
    expect(gustProgress(PROMISE_FLASH_MS)).toBe(1);
  });
  it('is only for a first launch when switched on', () => {
    expect(promiseDue(true, true)).toBe(true);
    expect(promiseDue(true, false)).toBe(false);
    expect(promiseDue(false, true)).toBe(false);
  });
});

describe('the HUD icons are big enough to read', () => {
  it('has a chest of at least 52, padlocks of at least 36 and a cage of at least 48 px in every view', () => {
    for (const v of Object.values(VIEWS)) {
      const l = concertHudLayout(v);
      expect(l.prizeBox.height).toBeGreaterThanOrEqual(52);
      expect(l.padlockSize.height).toBeGreaterThanOrEqual(36);
      expect(l.cage.height).toBeGreaterThanOrEqual(48);
    }
  });
});
