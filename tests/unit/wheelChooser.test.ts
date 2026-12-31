import { describe, expect, it } from 'vitest';

import {
  ALL_WORLDS,
  chooseNext,
  contrastWeight,
  poolFor,
  seededRng,
  startGate,
} from '../../src/scenes/carnival/wheel/chooser';
import {
  FIRST_SPIN,
  GOLD,
  POOL_STAGES,
  SEGMENTS_MAX,
  SHOWCASE,
  WORLD_LOOK,
  WORLD_TIER,
} from '../../src/scenes/carnival/wheel/wheel.data';

/** Plays a whole session of wins: returns the worlds in the order they were played. */
function simulate(seed: number, wins: number): { order: string[]; gates: number[]; golds: number } {
  const rng = seededRng(seed);
  const done = new Set<string>();
  const started = new Set<string>(['garden']);
  const order = ['garden'];
  const gates: number[] = [];
  let current = 'garden';
  let spins = 0;
  let streak = 0;
  let golds = 0;
  for (let n = 0; n < wins; n++) {
    const pool = poolFor({ done, started, current, spins });
    gates.push(pool.gate);
    const next = chooseNext({ done, started, current, spins, streak, rng });
    expect(pool.ids).toContain(next.id);
    expect(next.ring.some((s) => s.id === next.id)).toBe(true);
    if (next.gold) golds++;
    done.add(current);
    streak = next.gold ? 0 : streak + 1;
    spins++;
    if (next.lapTwo) {
      done.clear();
      started.clear();
    }
    started.add(next.id);
    current = next.id;
    order.push(next.id);
  }
  return { order, gates, golds };
}

describe('the wheel chooser over a long session', () => {
  it('visits all 25 worlds exactly once before any repeats, on every seed', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const { order } = simulate(seed, 24);
      expect(order.length).toBe(25);
      expect(new Set(order).size).toBe(25);
    }
  });

  it('starts lap two after all 25 are freed and again visits each world once', () => {
    const { order } = simulate(7, 24 + 25);
    expect(order[25]).not.toBe(order[24]);
    expect(new Set(order.slice(25, 49)).size).toBe(24);
  });

  it('never draws a world above the gate for the stage: tier 3 only from 12 freed, tier 2 only from 4', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const { order } = simulate(seed, 24);
      order.slice(1).forEach((id, k) => {
        const freedAfter = k + 1;
        const tier = WORLD_TIER[id] ?? 3;
        if (freedAfter < POOL_STAGES.allFrom) expect(tier).toBeLessThanOrEqual(2);
        if (freedAfter < POOL_STAGES.tier2From) expect(SHOWCASE).toContain(id);
      });
    }
  });

  it('draws the first spin from the three first-spin worlds', () => {
    for (let seed = 1; seed <= 40; seed++) expect(FIRST_SPIN).toContain(simulate(seed, 1).order[1]);
  });

  it('puts only never-started worlds first, lost ones only when no fresh one is left', () => {
    const lost = ALL_WORLDS.filter((_, i) => i % 2 === 0 && i > 0);
    const done = new Set(['garden']);
    const fresh = poolFor({ done, started: new Set(lost), current: 'garden', spins: 4 });
    for (const id of fresh.ids) expect(lost).not.toContain(id);
    // Everything but the lost worlds and the current one is freed: only the lost ones remain.
    const freed = new Set(ALL_WORLDS.filter((id) => !lost.includes(id) && id !== 'kitchen'));
    const left = poolFor({ done: freed, started: new Set(lost), current: 'kitchen', spins: 40 });
    expect(left.ids.length).toBeGreaterThan(0);
    for (const id of left.ids) expect(lost).toContain(id);
    expect(left.lapTwo).toBe(false);
  });

  it('relaxes the tier gate outward rather than repeat a freed world', () => {
    // Stage 2 would be the showcase only, but all of it is freed: it relaxes to tier 1 and beyond.
    const done = new Set(['garden', ...SHOWCASE.filter((id) => id !== 'car')]);
    const pool = poolFor({ done, started: new Set(), current: 'car', spins: 3 });
    expect(pool.ids.length).toBeGreaterThan(0);
    for (const id of pool.ids) expect(done.has(id)).toBe(false);
    expect(pool.gate).toBeGreaterThan(1);
  });

  it('shows at most eight segments, all of them real candidates, with no duplicates', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = seededRng(seed);
      const next = chooseNext({
        done: new Set(['garden']),
        started: new Set(),
        current: 'sea',
        spins: 5,
        streak: 0,
        rng,
      });
      expect(next.ring.length).toBeLessThanOrEqual(SEGMENTS_MAX);
      expect(new Set(next.ring.map((s) => s.id)).size).toBe(next.ring.length);
      const pool = poolFor({
        done: new Set(['garden']),
        started: new Set(),
        current: 'sea',
        spins: 5,
      });
      expect(pool.ids).toContain(next.id);
      // Decoys may come from beyond the gate, but never the world being played or one already freed while another is unfreed.
      for (const s of next.ring) {
        expect(s.id).not.toBe('sea');
        if (s.id !== next.id && !pool.ids.includes(s.id)) expect(s.id).not.toBe('garden');
      }
    }
  });

  it('always shows a full ring of eight while there are enough worlds, the winner among them', () => {
    const next = chooseNext({
      done: new Set(),
      started: new Set(),
      current: 'garden',
      spins: 0,
      streak: 0,
      rng: seededRng(3),
    });
    expect(next.ring).toHaveLength(SEGMENTS_MAX);
    expect(next.ring.some((s) => s.id === next.id)).toBe(true);
    expect(FIRST_SPIN).toContain(next.id);
  });

  it('has no golden segment before the third spin, and a streak of three is golden for certain', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const early = chooseNext({
        done: new Set(['garden']),
        started: new Set(),
        current: 'sea',
        spins: GOLD.fromSpin - 1,
        streak: 9,
        rng: seededRng(seed),
      });
      expect(early.gold).toBe(false);
      expect(early.ring.some((s) => s.gold)).toBe(false);
      const lucky = chooseNext({
        done: new Set(['garden']),
        started: new Set(),
        current: 'sea',
        spins: 6,
        streak: GOLD.streakForGold,
        rng: seededRng(seed),
      });
      expect(lucky.gold).toBe(true);
      expect(lucky.ring.find((s) => s.id === lucky.id)?.gold).toBe(true);
    }
  });

  it('about one spin in five is golden from the third spin', () => {
    let golds = 0;
    let total = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const r = chooseNext({
        done: new Set(['garden']),
        started: new Set(),
        current: 'sea',
        spins: 5,
        streak: 0,
        rng: seededRng(seed * 7),
      });
      total++;
      if (r.gold) golds++;
    }
    expect(golds / total).toBeGreaterThan(0.1);
    expect(golds / total).toBeLessThan(0.32);
  });

  it('puts the golden decoy just before the winner in the pointer`s path (the near miss)', () => {
    const r = chooseNext({
      done: new Set(['garden']),
      started: new Set(),
      current: 'sea',
      spins: 6,
      streak: 0,
      rng: seededRng(11),
    });
    if (!r.gold) {
      const at = r.ring.findIndex((s) => s.id === r.id);
      expect(r.ring[(at + 1) % r.ring.length]?.gold).toBe(true);
    }
  });

  it('favours a world unlike the last, and knows every world`s look', () => {
    for (const id of ALL_WORLDS) expect(WORLD_LOOK[id]).toBeDefined();
    expect(contrastWeight('garden', 'disco')).toBeGreaterThan(contrastWeight('garden', 'beach'));
    expect(startGate(1, 0)).toBe(0);
    expect(startGate(2, 3)).toBe(1);
    expect(startGate(6, 3)).toBe(3);
    expect(startGate(20, 3)).toBe(4);
  });
});
