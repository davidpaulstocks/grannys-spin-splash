import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  LADDER,
  derivePrices,
  launcherPower,
  launcherPrices,
  padlockGold,
  priceOf,
  rarityRank,
  roundTo,
  simulateJourney,
  worldSeconds,
  type Buy,
} from '../../src/scenes/carnival/shop/launcherEconomy';
import {
  PADLOCK_SHARE,
  PLAYERS,
  PORTRAIT_PRICE,
} from '../../src/scenes/carnival/shop/launcherEconomy.data';

/** The seconds of a journey through the first `worlds` worlds for `player`. */
function journeyS(player: keyof typeof PLAYERS, worlds: number): number {
  let s = 0;
  for (let w = 0; w < worlds; w++) s += worldSeconds(PLAYERS[player], w);
  return s;
}
const gaps = (buys: readonly Buy[]): number[] =>
  buys.slice(1).map((b, i) => b.atS - (buys[i]?.atS ?? 0));

describe('launcher prices', () => {
  it('gives the starter free and never makes a launcher cheaper than the one before', () => {
    const prices = launcherPrices();
    expect(prices.length).toBe(GUN_DEFS.length);
    expect(prices[0]).toBe(0);
    expect(priceOf(LADDER[0] ?? '')).toBe(0);
    for (let r = 1; r < prices.length; r++) {
      expect(prices[r]).toBeGreaterThan(0);
      expect(prices[r]).toBeGreaterThanOrEqual(prices[r - 1] ?? 0);
    }
  });

  it('keeps prices to two significant figures and works them out the same every time', () => {
    for (const p of launcherPrices()) expect(roundTo(p)).toBe(p);
    expect(derivePrices()).toEqual(launcherPrices());
    expect(roundTo(1234)).toBe(1200);
    expect(roundTo(0)).toBe(0);
  });

  it('pays a fifth of the next launcher for a padlock, and nothing once every one is owned', () => {
    const next = LADDER[1] ?? '';
    expect(padlockGold(next)).toBe(Math.round(PADLOCK_SHARE * priceOf(next)));
    expect(padlockGold(null)).toBe(0);
  });

  it('ranks rarities and weighs the launchers up the ladder', () => {
    expect(rarityRank(LADDER[0] ?? '')).toBe(0);
    expect(rarityRank(LADDER[LADDER.length - 1] ?? '')).toBeGreaterThan(
      rarityRank(LADDER[10] ?? ''),
    );
    expect(launcherPower(LADDER[0] ?? '')).toBe(0);
    expect(launcherPower(LADDER[LADDER.length - 1] ?? '')).toBe(1);
  });
});

describe('the simulated journey: the pace the owner asked for', () => {
  const competent = simulateJourney('competent', journeyS('competent', 25));
  const casual = simulateJourney('casual', journeyS('casual', 25));
  const middle = simulateJourney('middle', journeyS('middle', 25));

  it('puts the first launcher in a competent hand within 45 s, a casual one within 90 s', () => {
    expect(competent[0]?.atS ?? Infinity).toBeLessThanOrEqual(45);
    expect(casual[0]?.atS ?? Infinity).toBeLessThanOrEqual(90);
  });

  it('then about one every 60 to 90 s through the early worlds', () => {
    for (const g of gaps(middle).slice(0, 7)) {
      expect(g).toBeGreaterThanOrEqual(55);
      expect(g).toBeLessThanOrEqual(95);
    }
    for (const g of gaps(competent).slice(0, 7)) expect(g).toBeLessThanOrEqual(90);
    for (const g of gaps(casual).slice(0, 7)) expect(g).toBeLessThanOrEqual(150);
  });

  it('rises later: the gaps of the second half of the journey are longer than the early ones', () => {
    const g = gaps(middle);
    const early = g.slice(0, 7).reduce((a, b) => a + b, 0) / 7;
    const late = g.slice(-7).reduce((a, b) => a + b, 0) / 7;
    expect(late).toBeGreaterThan(early * 1.3);
    // A launcher still comes within about four minutes at the journey's end.
    expect(Math.max(...g)).toBeLessThan(260);
  });

  it('buys one at a time, in ladder order', () => {
    for (const buys of [competent, casual, middle])
      buys.forEach((b, i) => {
        expect(b.rung).toBe(i + 1);
        if (i > 0) expect(b.atS).toBeGreaterThan(buys[i - 1]?.atS ?? 0);
      });
  });

  it('leaves the ladder well short of its top at the journey end, so there is always one to save for', () => {
    expect(middle.length).toBeGreaterThan(15);
    expect(middle.length).toBeLessThan(LADDER.length - 10);
    // In the same half hour a competent player has bought more than a casual one.
    const half = 1800;
    expect(simulateJourney('competent', half).length).toBeGreaterThan(
      simulateJourney('casual', half).length,
    );
  });
});

describe('upright prices', () => {
  it('are the sideways ones times the measured share, still to two figures', () => {
    const id = LADDER[3] ?? '';
    const up = priceOf(id, true);
    expect(up).toBe(roundTo(priceOf(id) * PORTRAIT_PRICE));
    expect(padlockGold(id, true)).toBe(Math.round(PADLOCK_SHARE * up));
    expect(priceOf(LADDER[0] ?? '', true)).toBe(0);
  });
});
