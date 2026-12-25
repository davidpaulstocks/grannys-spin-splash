import { describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { buyGapMs } from '../../src/scenes/carnival/shop/handover';
import { HANDOVER } from '../../src/scenes/carnival/shop/handover.data';
import {
  LADDER,
  coinMultiplier,
  coinMultiplierOf,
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
    // Skill gold and every hit's own pay (docs/CARNIVAL_HITS_CAP_2026-12-23.md, "Every hit pays").
    expect(CASUAL_INCOME_PER_S).toBeCloseTo(62, 0);
    // About 1,000, 1,800 and 2,900 (the Garden), about 7,000 for the first opener: the curve's seconds
    // times the coin multiple of the launcher in hand while saving.
    expect(launcherPrices().slice(1, 5)).toEqual([1100, 1800, 2900, 7200]);
    expect(launcherPrices().slice(5, 8)).toEqual([6100, 7600, 9300]);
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
  // The first launcher past the hand-overs (`handover.ts`): its milestones are never topped up.
  const next = LADDER[HANDOVER.lastRung + 1] ?? '';
  it('a padlock pays 25 casual-seconds once the hand-overs are done, a villain 30', () => {
    expect(padlockGold({ next, gold: 0, world: 3, portrait: false })).toBe(
      Math.round(MILESTONE.padlockS * CASUAL_SECOND),
    );
    expect(villainGold(next)).toBe(Math.round(MILESTONE.villainS * CASUAL_SECOND));
    expect(villainGold(next, true)).toBe(Math.round(MILESTONE.villainS * CASUAL_SECOND * 2.4));
  });
  it('in the Garden a padlock tops the bank up to the next price', () => {
    const price = priceOf(LADDER[1] ?? '');
    expect(padlockGold({ next: LADDER[1] ?? '', gold: 100, world: 0, portrait: false, chest: false })).toBe(
      price - 100,
    );
    // Never less than the milestone.
    expect(padlockGold({ next: LADDER[1] ?? '', gold: 5000, world: 0, portrait: false, chest: false })).toBe(
      Math.round(MILESTONE.padlockS * CASUAL_SECOND),
    );
  });
  it('tops up only toward launchers 2 to 4: a Garden replayed later pays the milestone', () => {
    expect(padlockGold({ next: LADDER[8] ?? '', gold: 0, world: 0, portrait: false, chest: false })).toBe(
      Math.round(MILESTONE.padlockS * CASUAL_SECOND),
    );
  });
  it('pays nothing once every launcher is owned', () => {
    expect(padlockGold({ next: null, gold: 0, world: 0, portrait: false, chest: false })).toBe(0);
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

/**
 * The spec's table (section 9.4): launchers owned at 2, 5, 15, 30 and 60 minutes. The first two rows were
 * raised on 2026-12-24 (P3, docs/PFT_PASS_PLAN_2026-12-24.md bet B): launchers 2 to 6 are handed over
 * at milestones and the first three worlds are short since P2, so a slow player now owns five by two
 * minutes (it was three: on build 24b only 11% of real players ever got a second), and the casual
 * player five by two minutes and seven by five (they were four and six); from 15 minutes nothing moved.
 */
const TARGETS: Readonly<Record<Player, readonly number[]>> = {
  child: [5, 7, 11, 15, 22],
  casual: [5, 7, 13, 20, 30],
  competent: [4, 9, 20, 31, 46],
};
const MINUTES = [2, 5, 15, 30, 60];

describe('the simulated journey: three players against the pacing spec', () => {
  const runs: Record<Player, Buy[]> = {
    child: simulateJourney('child', 8 * HOURS, launcherPrices(), coinMultiplier, false),
    casual: simulateJourney('casual', 8 * HOURS, launcherPrices(), coinMultiplier, false),
    competent: simulateJourney('competent', 8 * HOURS, launcherPrices(), coinMultiplier, false),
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

  it('every player who clears the Garden owns three launchers (two handed over in it)', () => {
    for (const p of ['child', 'casual', 'competent'] as const)
      expect(runs[p].filter((b) => b.world === 0).length, p).toBeGreaterThanOrEqual(2);
  });

  it('hands the casual player launchers 2 to 6 on the plan of bet B (2 by 15 s ... 6 by 190 s)', () => {
    const want: readonly (readonly [number, number])[] = [
      [15, 2],
      [65, 3],
      [105, 4],
      [145, 5],
      [190, 6],
    ];
    for (const [s, n] of want)
      expect(ownedAfter(runs.casual, s), `${s} s`).toBeGreaterThanOrEqual(n);
    expect(ownedAfter(runs.child, 130), 'child at 130 s').toBeGreaterThanOrEqual(4);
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
        const gapS = buyGapMs(LADDER[b.rung] ?? null) / 1000;
        if (i > 0) expect(b.atS - (buys[i - 1]?.atS ?? 0)).toBeGreaterThanOrEqual(gapS);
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

describe('the coin multiple: big numbers, the same pace', () => {
  it('climbs with the ladder, from 1 for the starter, and never falls', () => {
    expect(coinMultiplier(0)).toBe(1);
    expect(coinMultiplierOf(LADDER[0] ?? '')).toBe(1);
    for (let r = 1; r < LADDER.length; r++)
      expect(coinMultiplier(r)).toBeGreaterThan(coinMultiplier(r - 1));
  });

  it('puts the prices on the owner landmarks: about 1,000, then 7,000, 500,000, 1,000,000 and 1,000,000,000', () => {
    const p = launcherPrices();
    expect(p[1]).toBeGreaterThanOrEqual(900);
    expect(p[1]).toBeLessThanOrEqual(1200);
    expect(p[4]).toBeGreaterThanOrEqual(6000);
    expect(p[4]).toBeLessThanOrEqual(8000);
    expect(p[45]).toBeGreaterThanOrEqual(400_000);
    expect(p[45]).toBeLessThanOrEqual(650_000);
    expect(p[60]).toBeGreaterThanOrEqual(800_000);
    expect(p[60]).toBeLessThanOrEqual(1_300_000);
    expect(priceOf('macaron_blaster')).toBeGreaterThanOrEqual(700_000_000);
    expect(priceOf('macaron_blaster')).toBeLessThanOrEqual(1_300_000_000);
    expect(Math.max(...p)).toBe(priceOf('macaron_blaster'));
  });

  it('keeps the seconds to every launcher as they were without it (prices and pay scale together)', () => {
    const flat = (): number => 1;
    for (const pl of ['child', 'casual', 'competent'] as const) {
      const a = simulateJourney(pl, 3 * HOURS, derivePrices(LADDER, flat), flat, false);
      const b = simulateJourney(pl, 3 * HOURS, launcherPrices(), coinMultiplier, false);
      const n = Math.min(a.length, b.length, 60);
      expect(n, pl).toBeGreaterThan(20);
      for (let i = 0; i < n; i++) {
        const want = a[i]?.atS ?? 0;
        // Two-figure prices and the gold left over shift a buy to the next natural stop (15 s) at most;
        // the few just after the hand-overs, whose gold carried over is worth a different share of
        // the next price with and without the multiple, by up to three hand-over gaps (seen: 57 s at the seventh, 72 s at the thirteenth).
        const near = i < HANDOVER.lastRung + 12 ? (3 * HANDOVER.gapMs) / 1000 : 0;
        const slack = Math.max(near, PACE.stopEveryS * 2, want * 0.06);
        expect(Math.abs((b[i]?.atS ?? 0) - want), `${pl} buy ${i + 1}`).toBeLessThanOrEqual(slack);
      }
    }
  });

  it('pays padlocks and villains by the multiple in hand', () => {
    const next = LADDER[30] ?? '';
    const m = coinMultiplier(29);
    expect(villainGold(next, false, m)).toBe(Math.round(MILESTONE.villainS * CASUAL_SECOND * m));
    expect(padlockGold({ next, gold: 0, world: 5, portrait: false, mul: m })).toBe(
      Math.round(MILESTONE.padlockS * CASUAL_SECOND * m),
    );
  });
});
