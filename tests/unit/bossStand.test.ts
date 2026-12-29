import { describe, expect, it } from 'vitest';

import { STAND } from '../../src/scenes/carnival/bosspace/bossStand.data';
import { StandClock, standHits } from '../../src/scenes/carnival/bosspace/bossStandRules';

/** Fights with a hit of `dmg` (of 100) every `gapMs`: when it ends, and how many stands were met. */
function fight(dmg: number, gapMs: number, on = true): { ms: number; stands: number } {
  const c = StandClock.forWorld(1, on);
  let hp = 100;
  let ms = 0;
  let stands = 0;
  while (hp > 0 && ms < 200000) {
    ms += gapMs;
    c.step(ms);
    const was = c.up;
    hp = c.take(hp, dmg, ms, 100).hp;
    if (!was && c.up) stands++;
  }
  return { ms, stands };
}

describe('the boss makes a stand', () => {
  it('against a strong player, so the fight lasts, but never past the last par by much', () => {
    const f = fight(12, 600);
    expect(f.stands).toBe(3);
    expect(f.ms).toBeGreaterThan(18000);
    expect(f.ms).toBeLessThan(32000);
  });
  it('never against a slow one: the fight is exactly as it was', () => {
    const slow = fight(6, 3000);
    expect(slow.stands).toBe(0);
    expect(slow).toEqual(fight(6, 3000, false));
  });
  it('holds his health at the gate, loses one a throw and counts a fan as one', () => {
    const c = StandClock.forWorld(1, true);
    expect(c.take(100, 60, 2000, 100).hp).toBeCloseTo(66);
    const n = c.left;
    expect(n).toBe(STAND.maxHits);
    expect(c.take(66, 9, 2500, 100)).toEqual({ hp: 66, hit: 'off' });
    expect(c.take(66, 9, 2550, 100).hit).toBe('held');
    expect(c.left).toBe(n - 1);
  });
  it('ends by itself at the par time', () => {
    const c = StandClock.forWorld(1, true);
    c.take(100, 60, 2000, 100);
    expect(c.step(5000)).toBe(false);
    expect(c.step(STAND.gates[0].parMs)).toBe(true);
    expect(c.up).toBe(false);
  });
  it('is only for the first worlds, and scales with how early he is reached', () => {
    expect(StandClock.forWorld(4, true).take(100, 60, 2000, 100).hp).toBe(40);
    expect(standHits(0)).toBe(0);
    expect(standHits(2000)).toBe(STAND.minHits);
    expect(standHits(60000)).toBe(STAND.maxHits);
  });
});
