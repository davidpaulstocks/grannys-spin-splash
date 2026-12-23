import { describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import {
  LADDER,
  derivePrices,
  launcherPower,
  launcherPrices,
  ownedAfter,
  padlockGold,
  priceOf,
  rarityRank,
  roundTo,
  simulateJourney,
  targetGapS,
  villainGold,
  type Buy,
} from '../../src/scenes/carnival/shop/launcherEconomy';
import {
  CASUAL_INCOME_PER_S,
  CASUAL_SECOND,
  MILESTONE,
  PACE,
  PORTRAIT_PRICE,
  type Player,
} from '../../src/scenes/carnival/shop/launcherEconomy.data';

const HOURS = 3600;

describe('launcher prices', () => {
  it('are one for every launcher of the catalogue, the starter free, each above nothing', () => {
    const prices = launcherPrices();
    expect(prices.length).toBe(LAUNCHER_CATALOG.length);
    expect(prices.length).toBe(90);
    expect(prices[0]).toBe(0);
    expect(priceOf(LADDER[0] ?? '')).toBe(0);
    for (let r = 1; r < prices.length; r++) expect(prices[r]).toBeGreaterThan(0);
  });

  it('come from the casual income and the curve, to two figures, the same every time', () => {
    for (const p of launcherPrices()) expect(roundTo(p)).toBe(p);
    expect(derivePrices()).toEqual(launcherPrices());
    expect(CASUAL_INCOME_PER_S).toBeCloseTo(60, 0);
    // The spec's figures: about 1,000, 1,600 and 2,400 (the Garden), 5,400 for the first opener.
    expect(launcherPrices().slice(1, 5)).toEqual([1000, 1600, 2400, 5400]);
    expect(launcherPrices().slice(5, 8)).toEqual([4200, 4800, 5400]);
  });

  it('makes every tier opener after the first cost half as much again as its neighbours', () => {
    const prices = launcherPrices();
    for (const row of LAUNCHER_CATALOG.filter((r) => r.opener && r.order > 5)) {
      const rung = row.order - 1;
      expect(prices[rung], row.id).toBeGreaterThan((prices[rung - 1] ?? 0) * 1.3);
    }
  });

  it('slows 3.5% a purchase from the eighth and never asks for more than five minutes', () => {
    expect(targetGapS(9) / targetGapS(8)).toBeCloseTo(1 + PACE.laterGrowth, 5);
    for (let n = 8; n < 90; n++) expect(targetGapS(n)).toBeLessThanOrEqual(PACE.laterCapS);
    expect(targetGapS(60)).toBe(PACE.laterCapS);
  });

  it('upright are the sideways ones times the measured share', () => {
    const id = LADDER[3] ?? '';
    expect(priceOf(id, true)).toBe(roundTo(priceOf(id) * PORTRAIT_PRICE));
    expect(priceOf(LADDER[0] ?? '', true)).toBe(0);
  });
});

describe('milestone gold', () => {
  const next = LADDER[5] ?? '';
  it('a padlock pays 25 casual-seconds after the first world, a villain 30', () => {
    expect(padlockGold({ next, gold: 0, world: 3, portrait: false })).toBe(
      MILESTONE.padlockS * CASUAL_SECOND,
    );
    expect(villainGold(next)).toBe(MILESTONE.villainS * CASUAL_SECOND);
    expect(villainGold(next, true)).toBe(Math.round(MILESTONE.villainS * CASUAL_SECOND * 2.4));
  });
  it('in the Garden a padlock tops the bank up to the next price', () => {
    const price = priceOf(LADDER[1] ?? '');
    expect(padlockGold({ next: LADDER[1] ?? '', gold: 100, world: 0, portrait: false })).toBe(
      price - 100,
    );
    // Never less than the milestone.
    expect(padlockGold({ next: LADDER[1] ?? '', gold: 5000, world: 0, portrait: false })).toBe(
      MILESTONE.padlockS * CASUAL_SECOND,
    );
  });
  it('tops up only toward launchers 2 to 4: a Garden replayed later pays the milestone', () => {
    expect(padlockGold({ next: LADDER[8] ?? '', gold: 0, world: 0, portrait: false })).toBe(
      MILESTONE.padlockS * CASUAL_SECOND,
    );
  });
  it('pays nothing once every launcher is owned', () => {
    expect(padlockGold({ next: null, gold: 0, world: 0, portrait: false })).toBe(0);
    expect(villainGold(null)).toBe(0);
  });
});

describe('ranks', () => {
  it('ranks tiers and weighs the launchers up the ladder', () => {
    expect(rarityRank(LADDER[0] ?? '')).toBe(0);
    expect(rarityRank('macaron_blaster')).toBe(8);
    expect(rarityRank('castle_crasher')).toBe(2);
    expect(launcherPower(LADDER[0] ?? '')).toBe(0);
    expect(launcherPower(LADDER[LADDER.length - 1] ?? '')).toBe(1);
  });
});

/** The spec's table (section 9.4): launchers owned at 2, 5, 15, 30 and 60 minutes. */
const TARGETS: Readonly<Record<Player, readonly number[]>> = {
  child: [3, 4, 8, 12, 20],
  casual: [4, 6, 12, 19, 30],
  competent: [4, 9, 20, 31, 46],
};
const MINUTES = [2, 5, 15, 30, 60];

describe('the simulated journey: three players against the pacing spec', () => {
  const runs: Record<Player, Buy[]> = {
    child: simulateJourney('child', 6 * HOURS),
    casual: simulateJourney('casual', 6 * HOURS),
    competent: simulateJourney('competent', 6 * HOURS),
  };

  for (const player of ['child', 'casual', 'competent'] as const) {
    it(`${player}: owns the spec's count at 2, 5, 15, 30 and 60 minutes`, () => {
      MINUTES.forEach((m, i) => {
        const want = TARGETS[player][i] ?? 0;
        const got = ownedAfter(runs[player], m * 60);
        // Within one launcher up to a quarter of an hour, within 15% after.
        const slack = m <= 15 ? 1 : Math.max(1, Math.round(want * 0.15));
        expect(
          Math.abs(got - want),
          `${player} at ${m} min: ${got} not ${want}`,
        ).toBeLessThanOrEqual(slack);
      });
    });
  }

  it('puts the first new launcher in every hand inside 45 s', () => {
    for (const p of ['child', 'casual', 'competent'] as const)
      expect(runs[p][0]?.atS ?? Infinity, p).toBeLessThanOrEqual(45);
  });

  it('every player who clears the Garden owns four launchers', () => {
    for (const p of ['child', 'casual', 'competent'] as const)
      expect(runs[p].filter((b) => b.world === 0).length, p).toBeGreaterThanOrEqual(3);
  });

  it('never makes a child wait more than twice the casual target for a launcher (after the Garden)', () => {
    const child = runs.child;
    child.slice(4).forEach((b, i) => {
      const gap = b.atS - (child[i + 3]?.atS ?? 0);
      const target = (launcherPrices()[b.rung] ?? 0) / CASUAL_INCOME_PER_S;
      expect(gap, `rung ${b.rung}`).toBeLessThanOrEqual(2 * target + PACE.stopEveryS);
    });
  });

  it('buys one at a time, in ladder order, never two within the reveal gap', () => {
    for (const buys of Object.values(runs))
      buys.forEach((b, i) => {
        expect(b.rung).toBe(i + 1);
        if (i > 0) expect(b.atS - (buys[i - 1]?.atS ?? 0)).toBeGreaterThanOrEqual(PACE.minGapS);
      });
  });

  it('takes a casual player about six hours to own all ninety, a competent one about three', () => {
    const at = (p: Player): number => (runs[p][88]?.atS ?? Infinity) / HOURS;
    expect(at('casual')).toBeGreaterThan(5);
    expect(at('casual')).toBeLessThan(7);
    expect(at('competent')).toBeGreaterThan(2.2);
    expect(at('competent')).toBeLessThan(3.3);
  });
});
