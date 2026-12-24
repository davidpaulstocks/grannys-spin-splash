import { describe, expect, it } from 'vitest';

import { COUNT } from '../../src/scenes/carnival/payout/payout.data';
import {
  MIDDLING,
  countTimeline,
  lockShown,
  partScores,
  payoutPlan,
  shownAt,
  stepsLanded,
  type PerfStats,
} from '../../src/scenes/carnival/payout/payoutRules';
import { villainGold } from '../../src/scenes/carnival/shop/launcherEconomy';

const FLAWLESS: PerfStats = {
  heartsLeft: 3,
  heartsMax: 3,
  pops: 30,
  bullseyes: 12,
  chainBest: 6,
  fightShare: 0.15,
};
const SCRAPE: PerfStats = {
  heartsLeft: 1,
  heartsMax: 3,
  pops: 20,
  bullseyes: 1,
  chainBest: 2,
  fightShare: 0.6,
};

describe('payout: performance-weighted villain gold', () => {
  const villains = [1, 3.4, 55].map((mul) => villainGold('x', false, mul));

  it('a middling fight pays the old villain gold, within 2%', () => {
    for (const v of [...villains, villainGold('x', true, 8)]) {
      const plan = payoutPlan(v, MIDDLING);
      expect(Math.abs(plan.total - v) / v).toBeLessThan(0.02);
    }
    expect(Object.values(partScores(MIDDLING)).every((s) => Math.abs(s - 0.5) < 1e-9)).toBe(true);
  });

  it('a flawless fight pays about 1.5 times, a scrape-through about 0.7', () => {
    for (const v of villains) {
      const top = payoutPlan(v, FLAWLESS).ratio;
      const low = payoutPlan(v, SCRAPE).ratio;
      expect(top).toBeGreaterThan(1.4);
      expect(top).toBeLessThanOrEqual(1.5);
      expect(low).toBeGreaterThan(0.6);
      expect(low).toBeLessThan(0.8);
    }
  });

  it('the parts and the base sum to the total, and a thing not measured scores middling', () => {
    const plan = payoutPlan(10_000, FLAWLESS);
    const sum = plan.base + Object.values(plan.parts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(plan.total);
    const unknown = { ...SCRAPE, heartsLeft: null, chainBest: null, fightShare: null, pops: 0 };
    expect(Object.values(partScores(unknown))).toEqual([0.5, 0.5, 0.5, 0.5]);
    expect(payoutPlan(0, FLAWLESS).total).toBe(0);
  });

  it('more hearts, more bullseyes, longer chains and a quicker fight never pay less', () => {
    const v = 20_000;
    const base = payoutPlan(v, MIDDLING).total;
    expect(payoutPlan(v, { ...MIDDLING, heartsLeft: 3 }).total).toBeGreaterThan(base);
    expect(payoutPlan(v, { ...MIDDLING, bullseyes: 8 }).total).toBeGreaterThan(base);
    expect(payoutPlan(v, { ...MIDDLING, chainBest: 5 }).total).toBeGreaterThan(base);
    expect(payoutPlan(v, { ...MIDDLING, fightShare: 0.25 }).total).toBeGreaterThan(base);
  });
});

describe('payout: the count-up timeline', () => {
  it('counts up to the total, never down, and ends inside the villain fall (2.2 s)', () => {
    for (const s of [FLAWLESS, MIDDLING, SCRAPE]) {
      const plan = payoutPlan(12_345, s);
      const tl = countTimeline(plan);
      expect(tl.endMs).toBeLessThanOrEqual(COUNT.maxMs + 1e-6);
      let last = 0;
      for (let t = 0; t <= tl.endMs; t += 20) {
        const v = shownAt(tl, t);
        expect(v).toBeGreaterThanOrEqual(last);
        last = v;
      }
      expect(shownAt(tl, tl.stampMs)).toBe(plan.total);
      expect(stepsLanded(tl, tl.stampMs)).toBe(tl.steps.length);
    }
  });

  it('a part worth nothing has no row, and the base count runs fast then slows', () => {
    const tl = countTimeline(payoutPlan(10_000, { ...SCRAPE, chainBest: 1, heartsLeft: 1 }));
    expect(tl.steps.some((s) => s.part === 'chain' || s.part === 'hearts')).toBe(false);
    const base = tl.steps.filter((s) => s.part === 'base');
    const first = base[0]?.value ?? 0;
    const lastGain = (base.at(-1)?.value ?? 0) - (base.at(-2)?.value ?? 0);
    expect(first).toBeGreaterThan(lastGain);
  });

  it('the padlock count reaches its gold', () => {
    expect(lockShown(900, 0).value).toBe(0);
    expect(lockShown(900, 10_000)).toEqual({ value: 900, step: 5, done: true });
  });
});
