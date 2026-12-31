/** The one blaster a world is bought (the owner, 2026-12-31): what it costs, and what 25 worlds of buying do to the bank. */

import { describe, expect, it } from 'vitest';

import { prizeFor } from '../../src/scenes/carnival/launchers/held/worldPrize';
import {
  coinMultiplier,
  LADDER,
  launcherPrices,
} from '../../src/scenes/carnival/shop/launcherEconomy';
import type { Player } from '../../src/scenes/carnival/shop/launcherEconomy.data';
import { priceAt, prizePrice, worldPay } from '../../src/scenes/carnival/shop/prizePrice';
import { commitPurchase } from '../../src/scenes/carnival/shop/shopNext';

const WORLDS = 25;
const START = LADDER[0] ?? '';

interface Journey {
  readonly owned: number;
  readonly misses: readonly number[];
  /** The bank after each world, as a multiple of that world's price. */
  readonly over: readonly number[];
  readonly bank: number;
}

/** 25 worlds of `player`, each paying what the ladder's model says and offering the villain's blaster. */
function journey(player: Player, share = 1): Journey {
  let save = { unlockedGuns: [START], selectedGunId: START };
  let bank = 0;
  const misses: number[] = [];
  const over: number[] = [];
  for (let w = 0; w < WORLDS; w++) {
    const id = prizeFor(save.unlockedGuns, LADDER, 3) ?? '';
    bank += worldPay(player, w, coinMultiplier(LADDER.indexOf(save.selectedGunId))) * share;
    const price = priceAt(prizePrice(id), bank, w === 0);
    const done = commitPurchase(save, id, price, bank);
    if (done) {
      save = done.save;
      bank = done.gold;
    } else misses.push(w);
    over.push(bank / prizePrice(id));
  }
  return { owned: save.unlockedGuns.length, misses, over, bank };
}

describe('what a prize costs', () => {
  it('is the ladder’s own price at first, and never more than that', () => {
    expect(prizePrice(LADDER[3] ?? '')).toBe(launcherPrices()[3]);
    for (let r = 3; r < LADDER.length; r += 3)
      expect(prizePrice(LADDER[r] ?? '')).toBeLessThanOrEqual((launcherPrices()[r] ?? 0) * 1.05);
    expect(prizePrice(START)).toBe(0);
    expect(prizePrice('nobody')).toBe(0);
  });

  it('climbs every world, upright too', () => {
    for (const portrait of [false, true]) {
      let last = 0;
      for (let r = 3; r <= 75; r += 3) {
        const p = prizePrice(LADDER[r] ?? '', portrait);
        expect(p, `rung ${r}`).toBeGreaterThan(last);
        last = p;
      }
    }
  });

  it('a first prize never costs more than the bank', () => {
    expect(priceAt(2900, 1200.7, true)).toBe(1200);
    expect(priceAt(2900, 5000, true)).toBe(2900);
    expect(priceAt(2900, 1200, false)).toBe(2900);
  });
});

describe('25 worlds of buying', () => {
  it('a middling player buys one every world and owns as many as when they were free', () => {
    const j = journey('casual');
    expect(j.misses).toEqual([]);
    expect(j.owned).toBe(76);
  });

  it('the bank does not balloon: about one or two prices are left after each', () => {
    const j = journey('casual');
    // Free, the same bank would have been the whole of the pay.
    j.over.slice(3).forEach((x, i) => expect(x, `world ${i + 4}`).toBeLessThan(2));
    let free = 0;
    for (let w = 0; w < WORLDS; w++) free += worldPay('casual', w, coinMultiplier(3 * w));
    expect(j.bank).toBeLessThan(free * 0.35);
  });

  it('a child misses now and then, never twice running, and still climbs', () => {
    const j = journey('child');
    j.misses.forEach((w, i) => expect(w - (j.misses[i - 1] ?? -9)).toBeGreaterThan(1));
    expect(j.misses.length).toBeLessThanOrEqual(5);
    expect(j.owned).toBeGreaterThanOrEqual(61);
  });

  it('a player earning two thirds of a middling one still never misses twice running', () => {
    const j = journey('casual', 2 / 3);
    j.misses.forEach((w, i) => expect(w - (j.misses[i - 1] ?? -9)).toBeGreaterThan(1));
  });
});
