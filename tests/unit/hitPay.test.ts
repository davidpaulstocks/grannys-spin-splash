import { describe, expect, it } from 'vitest';

import { HOME_FLIGHT_S, homePoint } from '../../src/scenes/carnival/coins/coinRules';
import { fillCrop } from '../../src/scenes/carnival/shop/shopRules';
import { BarTicker, TICK_RELEASE_MS } from '../../src/scenes/carnival/shop/BarTicker';
import { HIT_PAY } from '../../src/scenes/carnival/hitpay/hitPay.data';
import {
  crossedMagnitude,
  floatPaid,
  hitPay,
  magnitude,
  payWord,
  scaledPay,
} from '../../src/scenes/carnival/hitpay/hitPayRules';
import { migrateGold, migrationMultiple } from '../../src/scenes/carnival/shop/bankMigration';
import { CARNIVAL_ECONOMY } from '../../src/scenes/carnival/shop/launcherEconomy.data';
import { LADDER, coinMultiplier } from '../../src/scenes/carnival/shop/launcherEconomy';
import { keepWord } from '../../src/scenes/carnival/verb/simpleRules';

describe('every hit pays', () => {
  it('pays the base on any landed splash, a step more every few chain links, capped', () => {
    expect(hitPay(0)).toBe(HIT_PAY.base);
    expect(hitPay(HIT_PAY.chainEvery)).toBe(HIT_PAY.base + HIT_PAY.chainStep);
    expect(hitPay(999)).toBe(HIT_PAY.base + HIT_PAY.chainMax);
    for (let c = 1; c < 60; c++) expect(hitPay(c)).toBeGreaterThanOrEqual(hitPay(c - 1));
  });

  it('never rounds a payment to nothing: sideways a 1 still pays 1 coin', () => {
    expect(scaledPay(1, 1, 0.4, 1)).toBe(1);
    expect(scaledPay(3, 1, 0.4, 1)).toBe(1);
    expect(scaledPay(0, 1, 1, 1)).toBe(0);
    expect(scaledPay(-5, 1, 1, 1)).toBe(0);
  });

  it('multiplies by the launcher in hand: big numbers late on', () => {
    const top = coinMultiplier(LADDER.length - 1);
    expect(scaledPay(HIT_PAY.base, 1, 1, top)).toBe(Math.round(HIT_PAY.base * top));
    expect(scaledPay(HIT_PAY.base, 1, 1, top)).toBeGreaterThan(100_000);
  });

  it('shows exactly what was paid, whole up to 99,999, compact after, and never a word for nothing', () => {
    expect(payWord(24)).toBe('+24');
    expect(payWord(99_999)).toBe('+99,999');
    expect(payWord(125_000)).toBe('+125K');
    expect(payWord(3_400_000)).toBe('+3.4M');
    expect(payWord(0)).toBeNull();
    // Kept in the cut-down mode, compact ones too.
    for (const w of ['+24', '+99,999', '+125K', '+3.4M', '+1.2B'])
      expect(keepWord(w), w).toBe(true);
    const seen: string[] = [];
    floatPaid({ float: (_x, _y, s) => seen.push(s) }, 0, 0, 0);
    floatPaid({ float: (_x, _y, s) => seen.push(s) }, 0, 0, 7);
    expect(seen).toEqual(['+7']);
  });
});

describe('the bar ticks as the coins land', () => {
  it('holds each gain until a coin lands, then shows it; never shows gold not in the bank', () => {
    const b = new BarTicker();
    expect(b.step(100, 0).shown).toBe(100);
    expect(b.step(130, 10).shown).toBe(100);
    expect(b.arrive()).toBe(30);
    expect(b.step(130, 20).shown).toBe(130);
    expect(b.arrive()).toBe(0);
  });

  it('lets a gain in by itself if no coin lands, and shows a spend at once', () => {
    const b = new BarTicker();
    b.step(0, 0);
    b.step(50, 0);
    expect(b.step(50, TICK_RELEASE_MS - 1).shown).toBe(0);
    const r = b.step(50, TICK_RELEASE_MS);
    expect(r).toEqual({ shown: 50, released: 50 });
    b.step(80, 1000);
    expect(b.step(10, 1001).shown).toBe(10);
  });
});

describe('older saves keep their place on the bar', () => {
  it('scales the gold once by the multiple of the launcher being saved with, and marks the save', () => {
    const owned = LADDER.slice(0, 31);
    const m = migrationMultiple(owned);
    expect(m).toBeCloseTo(coinMultiplier(30), 6);
    const r = migrateGold({ carnivalGold: 10_000, unlockedGuns: owned });
    expect(r).toEqual({ gold: Math.floor(10_000 * m), economy: CARNIVAL_ECONOMY, migrated: true });
    const again = migrateGold({
      carnivalGold: r.gold,
      carnivalEconomy: r.economy,
      unlockedGuns: owned,
    });
    expect(again).toEqual({ gold: r.gold, economy: CARNIVAL_ECONOMY, migrated: false });
  });

  it('leaves a fresh or a starter save as it is (the multiple is 1), and copes with nonsense', () => {
    expect(migrateGold({ unlockedGuns: [LADDER[0] ?? ''] }).gold).toBe(0);
    expect(migrateGold({ carnivalGold: 500, unlockedGuns: [LADDER[0] ?? ''] }).gold).toBe(500);
    expect(migrateGold({ carnivalGold: Number.NaN, unlockedGuns: [] }).gold).toBe(0);
    expect(migrationMultiple(LADDER)).toBe(coinMultiplier(LADDER.length - 1));
  });

  it('cuts an older fortune to the next blaster’s price, once, and never raises a bank', () => {
    const save = { carnivalGold: 41_486, carnivalEconomy: 2, unlockedGuns: LADDER.slice(0, 7) };
    const cut = migrateGold(save, 18_000);
    expect(cut).toEqual({ gold: 18_000, economy: CARNIVAL_ECONOMY, migrated: true });
    const later = { ...save, carnivalGold: 50_000, carnivalEconomy: cut.economy };
    expect(migrateGold(later, 18_000).gold).toBe(50_000);
    expect(migrateGold({ ...save, carnivalGold: 900 }, 18_000).gold).toBe(900);
    // With the new win off, or every blaster owned, there is nothing to cut to.
    expect(migrateGold(save).gold).toBe(41_486);
  });
});

describe('magnitudes for the purse and the price tag', () => {
  it('names thousands, millions and billions, and notices the crossing up only', () => {
    expect([999, 1000, 999_999, 1_000_000, 1e9].map(magnitude)).toEqual([0, 1, 1, 2, 3]);
    expect(crossedMagnitude(999_000, 1_000_400)).toBe(true);
    expect(crossedMagnitude(1_000_400, 999_000)).toBe(false);
    expect(crossedMagnitude(2000, 3000)).toBe(false);
  });
});

describe('a coin flies home', () => {
  it('reaches home in a fixed time whatever the distance, even if home moves', () => {
    const from = { x: 0, y: 800 };
    expect(homePoint(from, { x: 700, y: 100 }, 0)).toMatchObject({ x: 0, y: 800, done: false });
    expect(homePoint(from, { x: 700, y: 100 }, HOME_FLIGHT_S)).toEqual({
      x: 700,
      y: 100,
      done: true,
    });
    expect(homePoint(from, { x: 5000, y: -900 }, HOME_FLIGHT_S + 1).done).toBe(true);
    const mid = homePoint(from, { x: 700, y: 100 }, HOME_FLIGHT_S / 2);
    expect(mid.x).toBeGreaterThan(0);
    expect(mid.x).toBeLessThan(700);
  });
});

describe('the bar shows the gold from the first coin', () => {
  it('lays the share across the gold, shows any gold at all, and nothing for nothing', () => {
    expect(fillCrop(0, 0.025)).toBe(0);
    expect(fillCrop(0.001, 0.025)).toBeGreaterThan(0.025 + 0.04);
    expect(fillCrop(1, 0.025)).toBeCloseTo(0.975, 6);
    expect(fillCrop(0.5, 0.025)).toBeCloseTo(0.5, 6);
    for (let s = 0.05; s < 1; s += 0.05)
      expect(fillCrop(s + 0.01, 0.025)).toBeGreaterThan(fillCrop(s, 0.025));
  });
});
