import { describe, expect, it } from 'vitest';

import { DOUBLE_COINS_MS, GRAMOPHONE_FLOAT_MS } from '../../src/scenes/concert/gramophone.data';
import {
  chipItem,
  chipKey,
  DoubleCoins,
  floatX,
  floatY,
  GramophoneVisit,
} from '../../src/scenes/concert/gramophoneRules';

describe('GramophoneVisit', () => {
  it('never appears by itself: no amount of play calls it', () => {
    const v = new GramophoneVisit(new Set());
    for (let t = 0; t < 1_000_000; t += 100) v.advance(100, true);
    expect(v.floatMs).toBeNull();
  });

  it('an event calls it, it floats 10 s and leaves', () => {
    const v = new GramophoneVisit(new Set());
    expect(v.offer('garden', 'padlock')).toBe(true);
    expect(v.reason).toBe('padlock');
    let left = 0;
    for (let t = 0; t < GRAMOPHONE_FLOAT_MS + 200; t += 100) {
      if (v.advance(100, true) === 'left') left = t + 100;
    }
    expect(left).toBe(GRAMOPHONE_FLOAT_MS);
    expect(v.floatMs).toBeNull();
  });

  it('comes at most once per place, however many events fire', () => {
    const seen = new Set<string>();
    const v = new GramophoneVisit(seen);
    expect(v.offer('garden', 'padlock')).toBe(true);
    v.dismiss();
    expect(v.offer('garden', 'weather')).toBe(false);
    expect(v.offer('kitchen', 'weather')).toBe(true);
  });

  it('does not advance while not playing, and is not called while coins are doubled or it is already out', () => {
    const v = new GramophoneVisit(new Set());
    v.offer('garden', 'padlock');
    v.advance(GRAMOPHONE_FLOAT_MS * 2, false);
    expect(v.floatMs).toBe(0);
    expect(v.offer('kitchen', 'weather')).toBe(false);
    v.dismiss();
    expect(v.offer('kitchen', 'weather', true)).toBe(false);
  });

  it('floats from the right edge to the left', () => {
    expect(floatX(0, 0, 1000, 100)).toBe(1100);
    expect(floatX(1, 0, 1000, 100)).toBe(-100);
    expect(floatX(0.5, 0, 1000, 100)).toBe(500);
  });
});

describe('DoubleCoins', () => {
  it('doubles for exactly a minute of play, then stops', () => {
    const d = new DoubleCoins();
    expect(d.multiplier).toBe(1);
    expect(d.extra(10)).toBe(0);
    d.start();
    expect(d.multiplier).toBe(2);
    expect(d.extra(10)).toBe(10);
    d.advance(DOUBLE_COINS_MS - 1, true);
    expect(d.active).toBe(true);
    d.advance(1, true);
    expect(d.active).toBe(false);
    expect(d.extra(10)).toBe(0);
  });

  it('holds while paused, does not stack, and ignores coins that fell', () => {
    const d = new DoubleCoins();
    d.start();
    d.advance(30_000, false);
    expect(d.remainingMs).toBe(DOUBLE_COINS_MS);
    d.advance(30_000, true);
    d.start();
    expect(d.remainingMs).toBe(DOUBLE_COINS_MS);
    expect(d.extra(-5)).toBe(0);
  });
});

describe('chipItem', () => {
  const none = new Set<string>();

  it('offers the chip only for a short item with at least half held', () => {
    const items = [
      { kind: 'seat', price: 100 },
      { kind: 'blaster', price: 1000 },
    ] as const;
    expect(chipItem(items, 60, none)?.kind).toBe('seat');
    expect(chipItem(items, 49, none)).toBeNull();
    expect(chipItem(items, 100, none)?.kind).not.toBe('seat');
    expect(chipItem(items, 600, none)?.kind).toBe('blaster');
  });

  it('offers each item once: after its video it is never offered again, with no timer', () => {
    const items = [{ kind: 'seat', price: 100 }] as const;
    const offered = new Set<string>();
    expect(chipItem(items, 60, offered)?.kind).toBe('seat');
    offered.add(chipKey(items[0]));
    expect(chipItem(items, 60, offered)).toBeNull();
    expect(chipItem([{ kind: 'seat', price: 250 }], 200, offered)?.kind).toBe('seat');
  });

  it('picks the item nearest to afforded when two qualify', () => {
    const items = [
      { kind: 'seat', price: 100 },
      { kind: 'blaster', price: 80 },
    ] as const;
    expect(chipItem(items, 60, none)?.kind).toBe('blaster');
  });
});

describe('floatY', () => {
  it('keeps the whole picture, bob and halo included, under the HUD band', () => {
    const band = 150;
    for (const bob of [-14, 0, 14]) {
      const centre = floatY(band, 180, 14, 8) + bob;
      expect(centre - 90).toBeGreaterThanOrEqual(band + 8);
    }
  });
});

describe('rewarded offers wait until something has been earned', () => {
  it('stay closed until the player has broken a padlock of their own', async () => {
    const { rewardedOffersOpen } = await import('../../src/scenes/concert/gramophoneRules');
    expect(rewardedOffersOpen(0)).toBe(false);
    // A fresh place opens with one padlock already open: that must not open the offers.
    expect(rewardedOffersOpen(1)).toBe(false);
    expect(rewardedOffersOpen(2)).toBe(true);
  });
});

describe('the rewarded pacer', () => {
  it('offers nothing in the first 150 s of play, then lets one surface in and blocks every other until four minutes after it left', async () => {
    const { RewardedPacer } = await import('../../src/scenes/concert/rewardedPacer');
    const { FIRST_OFFER_AFTER_MS, REWARDED_COOLDOWN_MS } =
      await import('../../src/scenes/concert/gramophone.data');
    const p = new RewardedPacer();
    expect(p.tryClaim('gramophone')).toBe(false);
    p.advance(FIRST_OFFER_AFTER_MS - 1000, true);
    p.advance(60_000, false);
    expect(p.tryClaim('gramophone')).toBe(false);
    p.advance(1000, true);
    expect(p.tryClaim('gramophone')).toBe(true);
    expect(p.tryClaim('chip')).toBe(false);
    expect(p.tryClaim('gramophone')).toBe(true);
    p.advance(REWARDED_COOLDOWN_MS * 2, true);
    expect(p.tryClaim('guest')).toBe(false);
    p.release('chip');
    expect(p.holds('gramophone')).toBe(true);
    p.release('gramophone');
    expect(p.tryClaim('chip')).toBe(false);
    p.advance(REWARDED_COOLDOWN_MS - 1000, true);
    p.advance(60_000, false);
    expect(p.tryClaim('chip')).toBe(false);
    p.advance(1000, true);
    expect(p.tryClaim('guest')).toBe(true);
    expect(p.tryClaim('chip')).toBe(false);
  });
});

describe('bubbleCentre', () => {
  it('sits beside the gramophone at its height and inside the margins', async () => {
    const { bubbleCentre } = await import('../../src/scenes/concert/gramophoneRules');
    const a = bubbleCentre(200, 150, 120, 236, 8, 0, 1280, 32);
    expect(a.y).toBe(150);
    expect(a.x).toBeGreaterThan(200);
    const b = bubbleCentre(1250, 150, 120, 236, 8, 0, 1280, 32);
    expect(b.x).toBeLessThan(1250);
    const c = bubbleCentre(10, 150, 120, 236, 8, 0, 300, 32);
    expect(c.x - 118).toBeGreaterThanOrEqual(32);
    expect(c.x + 118).toBeLessThanOrEqual(300 - 32);
  });
});
