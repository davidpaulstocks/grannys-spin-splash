import { describe, expect, it } from 'vitest';

import { formatCount, formatMultiplier } from '../../src/utils/formatCount';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  formatGain,
  formatStat,
  gunStats,
  statCeilings,
  statRows,
} from '../../src/systems/gunStats';

const gun = (id: string) => {
  const found = GUN_DEFS.find((g) => g.id === id);
  if (!found) throw new Error(`missing gun ${id}`);
  return found;
};

describe('gun stats', () => {
  it('reads coins, power (fill power x streams) and water (tank / drain)', () => {
    expect(gunStats(gun('shark_soaker'))).toEqual({ coins: 1.5, power: 28, water: 197.5 });
    expect(gunStats(gun('splashjr'))).toEqual({ coins: 2.8, power: 31.5, water: 242 });
  });

  it('grows coins and power with the level, and leaves water alone', () => {
    const base = gunStats(gun('shark_soaker'), 1);
    const top = gunStats(gun('shark_soaker'), 5);
    expect(top.coins).toBeCloseTo(base.coins * 1.6);
    expect(top.power).toBeCloseTo(base.power * 1.32);
    expect(top.water).toBe(base.water);
  });

  it('builds three rows from the old gun to the new, with the gain', () => {
    const rows = statRows(gunStats(gun('shark_soaker')), gunStats(gun('splashjr')));
    expect(rows.map((r) => r.key)).toEqual(['coins', 'power', 'water']);
    expect(rows[0]).toMatchObject({ from: 1.5, to: 2.8 });
    expect(rows[0]?.gain).toBeCloseTo(1.3);
    expect(rows[1]?.gain).toBe(3.5);
    expect(rows[2]?.gain).toBeCloseTo(242 - 197.5);
    for (const r of rows) {
      expect(r.toFill).toBeGreaterThan(r.fromFill);
      expect(r.toFill).toBeLessThanOrEqual(1);
    }
  });

  it('shows no gain when the new gun is weaker at something', () => {
    const rows = statRows(gunStats(gun('inferno')), gunStats(gun('shark_soaker')));
    expect(rows.every((r) => r.gain === 0)).toBe(true);
  });

  it('keeps every bar inside the track', () => {
    const ceiling = statCeilings();
    for (const g of GUN_DEFS) {
      const s = gunStats(g, 5);
      expect(s.coins).toBeLessThanOrEqual(ceiling.coins);
      expect(s.power).toBeLessThanOrEqual(ceiling.power);
      expect(s.water).toBeLessThanOrEqual(ceiling.water);
    }
  });

  it('prints each stat the way the reveal shows it', () => {
    expect(formatStat('coins', 1.5)).toBe('×1.5');
    expect(formatStat('coins', 1.15)).toBe('×1.15');
    expect(formatStat('power', 27.6)).toBe('28');
    expect(formatGain('coins', 0.5)).toBe('+0.5');
    expect(formatGain('water', 47.5)).toBe('+48');
  });
});

describe('big multipliers', () => {
  it('prints a small multiplier with its decimals and a big one as a count', () => {
    expect(formatMultiplier(1.5)).toBe('1.5');
    expect(formatMultiplier(45.8)).toBe('45.8');
    expect(formatMultiplier(154.1)).toBe('154');
    expect(formatMultiplier(8505.6)).toBe('8,506');
    expect(formatMultiplier(973685)).toBe('973,685');
    expect(formatStat('coins', 10206.7)).toBe('×10,207');
    expect(formatGain('coins', 1701.1)).toBe('+1,701');
  });

  it('shows a power gain under one with its first decimal, never as +0', () => {
    expect(formatGain('power', 0.5)).toBe('+0.5');
    expect(formatGain('power', 0)).toBe('+0');
    expect(formatGain('power', 2.4)).toBe('+2');
  });

  it('counts into the trillions', () => {
    expect(formatCount(160_000_000_000)).toBe('160B');
    expect(formatCount(9_999_999)).toBe('9,999,999');
    expect(formatCount(2_300_000_000_000)).toBe('2.3T');
  });
});
