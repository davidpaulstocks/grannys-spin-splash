/**
 * The owner's rule (2026-12-31): "I should be earning just enough to afford the next gun". Seeded players walk
 * the 25 worlds with the purse's own rules; the bands below are what a world may earn and what a purchase may leave.
 * A player is their raw pay of play in prices and how their fights go, as `tools/reward-check/bank.mjs` read them.
 */

import { describe, expect, it } from 'vitest';

import { rng } from '../../src/dev/pftGateRules';
import { winGold } from '../../src/scenes/carnival/reward/bigwin/winGold';
import { prizeFor } from '../../src/scenes/carnival/launchers/held/worldPrize';
import { MIDDLING, type PerfStats } from '../../src/scenes/carnival/payout/payoutRules';
import { LADDER } from '../../src/scenes/carnival/shop/launcherEconomy';
import { prizePrice } from '../../src/scenes/carnival/shop/prizePrice';
import { playEarned } from '../../src/scenes/carnival/shop/purseCurve';
import { commitPurchase } from '../../src/scenes/carnival/shop/shopNext';
import { bonusFor } from '../../src/scenes/carnival/wheel/spin/powerRules';

const WORLDS = 25;
const SEEDS = 200;

interface Walker {
  /** Raw pay of play in the first world and, on average, in a later one, in prices. */
  readonly first: number;
  readonly later: number;
  readonly fight: Partial<PerfStats>;
  /** How hard the wheel is pulled. */
  readonly pull: number;
}

const WALKERS = {
  weak: {
    first: 2.2,
    later: 0.45,
    fight: { heartsLeft: 1, bullseyes: 2, chainBest: 2, fightShare: 0.6 },
    pull: 0.6,
  },
  middling: { first: 3, later: 0.7, fight: {}, pull: 0.6 },
  strong: {
    first: 3.5,
    later: 1.4,
    fight: { heartsLeft: 3, bullseyes: 6, chainBest: 5, fightShare: 0.25 },
    pull: 1,
  },
} satisfies Record<string, Walker>;

interface World {
  readonly price: number;
  /** Earned here, in this blaster's prices. */
  readonly earned: number;
  readonly bought: boolean;
  /** The bank after the purchase and the wheel, over the next blaster's price. */
  readonly left: number;
  readonly beforeWin: number;
  readonly bank: number;
}

function walk(who: Walker, seed: number, portrait = true, bank = 0): World[] {
  const rand = rng(seed);
  const start = LADDER[0] ?? '';
  let save = { unlockedGuns: [start], selectedGunId: start };
  let gold = bank;
  const out: World[] = [];
  for (let w = 0; w < WORLDS; w++) {
    const id = prizeFor(save.unlockedGuns, LADDER, 3) ?? '';
    const price = prizePrice(id, portrait);
    const first = LADDER.indexOf(id) <= 3;
    const luck = 0.5 + 1.1 * rand(); // the measured worlds swing about this much
    const raw = (first ? who.first : who.later) * luck;
    const was = gold;
    gold += Math.round(price * playEarned(raw, gold / price, first));
    const beforeWin = gold / price;
    const { plan, extra } = winGold({
      bank: gold,
      cost: price,
      first: w === 0,
      worth: 1,
      stats: { ...MIDDLING, ...who.fight },
      linksPaid: 0,
    });
    gold += plan.total + extra;
    const earned = (gold - was) / price;
    const done = commitPurchase(save, id, price, gold);
    if (done) [save, gold] = [done.save, done.gold];
    const next = prizeFor(save.unlockedGuns, LADDER, 3) ?? id;
    gold += bonusFor(who.pull, prizePrice(next, portrait));
    const left = gold / prizePrice(next, portrait);
    out.push({ price, earned, bought: !!done, left, beforeWin, bank: gold });
  }
  return out;
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const all = (who: Walker): World[][] =>
  Array.from({ length: SEEDS }, (_, i) => walk(who, i + 1, i % 2 === 0));

describe('25 worlds of just enough', () => {
  const runs = { weak: all(WALKERS.weak), mid: all(WALKERS.middling), strong: all(WALKERS.strong) };

  it('everyone buys in the first world', () => {
    for (const r of Object.values(runs)) for (const j of r) expect(j[0]?.bought).toBe(true);
  });

  it('a middling player buys every world and is left with under 0.4 of the next price', () => {
    for (const j of runs.mid)
      j.forEach((w, i) => {
        expect(w.bought, `world ${i + 1}`).toBe(true);
        expect(w.left, `world ${i + 1}`).toBeLessThan(0.4);
      });
  });

  it('a middling world earns 1.0 to 1.6 of its price', () => {
    for (let w = 0; w < WORLDS; w++) {
      const e = mean(runs.mid.map((j) => j[w]?.earned ?? 0));
      expect(e, `world ${w + 1}`).toBeGreaterThanOrEqual(1);
      expect(e, `world ${w + 1}`).toBeLessThanOrEqual(1.6);
    }
  });

  it('the blaster is never affordable before the villain falls, for a middling player', () => {
    for (const j of runs.mid) for (const w of j) expect(w.beforeWin).toBeLessThan(1);
  });

  it('a weak player earns 0.7 to 1.1 of a price, misses now and then and never twice running', () => {
    for (const j of runs.weak) {
      const later = j.slice(1);
      expect(mean(later.map((w) => w.earned))).toBeGreaterThan(0.7);
      expect(mean(later.map((w) => w.earned))).toBeLessThan(1.1);
      j.forEach((w, i) =>
        expect(w.bought || (j[i - 1]?.bought ?? true), `world ${i + 1}`).toBe(true),
      );
      expect(j.filter((w) => !w.bought).length).toBeLessThanOrEqual(9);
    }
    expect(mean(runs.weak.map((j) => j.filter((w) => !w.bought).length))).toBeGreaterThan(1);
  });

  it('a strong player keeps more, and never a fortune', () => {
    for (const j of runs.strong) for (const w of j) expect(w.left).toBeLessThan(0.65);
    const kept = (r: World[][]): number => mean(r.flat().map((w) => w.left));
    expect(kept(runs.strong)).toBeGreaterThan(kept(runs.mid));
  });

  it('no bank outgrows its seven figures', () => {
    for (const r of Object.values(runs))
      for (const j of r) for (const w of j) expect(w.bank).toBeLessThan(9_999_999);
  });

  it('a bank left over from an older build is down to a small one within three worlds', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const j = walk(WALKERS.middling, seed, true, prizePrice(LADDER[3] ?? '', true));
      expect(j[2]?.left).toBeLessThan(0.4);
    }
  });

  if (process.env.PURSE_TABLE)
    it('prints', () => {
      const f = (n: number): string => n.toFixed(2);
      for (let w = 0; w < WORLDS; w++) {
        const cols = Object.values(runs).map((r) => {
          const at = r.map((j) => j[w] as World);
          const most = Math.max(...at.map((x) => x.left));
          return `| ${f(mean(at.map((x) => x.earned)))} | ${Math.round(100 * mean(at.map((x) => +x.bought)))}% | ${f(mean(at.map((x) => x.left)))} (${f(most)}) `;
        });
        process.stderr.write(`| ${w + 1} | ${runs.mid[0]?.[w]?.price} ${cols.join('')}|\n`);
      }
    });
});
