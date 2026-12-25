import { describe, expect, it } from 'vitest';

import { FIRST10 } from '../../src/scenes/carnival/first10/first10.data';
import {
  chainBoost,
  first10Eligible,
  levelAt,
  megaThrow,
  quietAt,
  refillDue,
  stampCoins,
  stampLook,
  stampMult,
  stampable,
  villainDue,
  wave1Quota,
  wowDue,
} from '../../src/scenes/carnival/first10/first10Rules';

describe('first ten seconds: who gets it', () => {
  it('plays only in the Garden, for a first-ever player, once a session, with the switch on', () => {
    expect(first10Eligible('garden', true, false, true)).toBe(true);
    expect(first10Eligible('kitchen', true, false, true)).toBe(false);
    expect(first10Eligible('garden', false, false, true)).toBe(false);
    expect(first10Eligible('garden', true, true, true)).toBe(false);
    expect(first10Eligible('garden', true, false, false)).toBe(false);
  });
});

describe('first ten seconds: the schedule', () => {
  it('holds the first level-up to about 4 s only when running', () => {
    expect(levelAt(true)).toBe(FIRST10.levelAtMs);
    expect(levelAt(false)).toBe(0);
    expect(FIRST10.levelAtMs).toBeGreaterThanOrEqual(4000);
    expect(FIRST10.levelAtMs).toBeLessThanOrEqual(5000);
  });

  it('brings the villain after wave 1 and the level-up, and always by the latest time', () => {
    // Wave 1 cleared at 3 s, no level-up yet: he waits for the level-up's slot.
    expect(villainDue(3000, 3000, false, null)).toBe(false);
    // Cleared, level-up a moment ago: he waits for its moment to finish.
    expect(villainDue(5000, 4800, false, 4500)).toBe(false);
    expect(villainDue(6000, 4800, false, 4500)).toBe(true);
    // A wash still running holds him.
    expect(villainDue(7000, 6900, true, 4500)).toBe(false);
    // An idle player: nothing cleared, but the latest time comes.
    expect(villainDue(FIRST10.villainLatestMs - 1, null, false, null)).toBe(false);
    expect(villainDue(FIRST10.villainLatestMs, null, false, null)).toBe(true);
  });

  it('keeps the opening quiet until the warning has played', () => {
    expect(quietAt(1000, false)).toBe(true);
    expect(quietAt(FIRST10.quietMs + 100, false)).toBe(true);
    expect(quietAt(FIRST10.quietMs + 100, true)).toBe(false);
    expect(quietAt(FIRST10.endMs, false)).toBe(false);
  });

  it('fills wave 1 of the opening lap only', () => {
    expect(wave1Quota(20, 1, 0, true)).toBe(Math.round(20 * FIRST10.wave1QuotaMul));
    expect(wave1Quota(20, 2, 0, true)).toBe(20);
    expect(wave1Quota(20, 1, 1, true)).toBe(20);
    expect(wave1Quota(20, 1, 0, false)).toBe(20);
  });

  it('tops wave 1 up while it runs and its schedule is spent, never after its time', () => {
    const r = FIRST10.refill;
    expect(refillDue(3000, -Infinity, 1, 'run', 20, 20, 2)).toBe(true);
    expect(refillDue(3000, -Infinity, 1, 'run', 18, 20, 2)).toBe(false);
    expect(refillDue(3000, -Infinity, 1, 'run', 20, 20, r.belowAlive)).toBe(false);
    expect(refillDue(3000, 2900, 1, 'run', 20, 20, 2)).toBe(false);
    expect(refillDue(3000, 2900, 1, 'run', 20, 20, 0)).toBe(true);
    expect(refillDue(r.untilMs, -Infinity, 1, 'run', 20, 20, 0)).toBe(false);
    expect(refillDue(3000, -Infinity, 2, 'run', 20, 20, 0)).toBe(false);
    expect(refillDue(3000, -Infinity, 1, 'clear', 20, 20, 0)).toBe(false);
  });

  it('washes wave 1 away when it is down to its last few', () => {
    const w = FIRST10.wow;
    expect(wowDue(w.afterMs, 1, 30, 30, w.aliveMax, false)).toBe(true);
    expect(wowDue(w.afterMs, 1, 30, 30, w.aliveMax + 1, false)).toBe(false);
    expect(wowDue(w.afterMs, 1, 30, 30, 0, false)).toBe(false);
    expect(wowDue(w.afterMs - 1, 1, 30, 30, 2, false)).toBe(false);
    expect(wowDue(w.afterMs, 1, 29, 30, 2, false)).toBe(false);
    expect(wowDue(w.afterMs, 1, 30, 30, 2, true)).toBe(false);
  });
});

describe('first ten seconds: the chain boosts', () => {
  const base = { t: 1000, shots: 0, lastMegaShotAt: -Infinity, surgeUntil: 0 };

  it('makes the first throws MEGA', () => {
    expect(megaThrow(0, 1000)).toBe(true);
    expect(megaThrow(FIRST10.mega.throws, 1000)).toBe(false);
    expect(megaThrow(0, FIRST10.mega.untilMs)).toBe(false);
    const b = chainBoost(base);
    expect(b.reachMul).toBe(FIRST10.mega.reachMul);
    expect(b.capBonus).toBe(FIRST10.mega.capBonus);
  });

  it("keeps the boost through the last MEGA throw's chain, then drops it", () => {
    const shots = FIRST10.mega.throws;
    expect(chainBoost({ ...base, t: 3000, shots, lastMegaShotAt: 2500 }).reachMul).toBe(
      FIRST10.mega.reachMul,
    );
    const after = chainBoost({
      ...base,
      t: 2500 + FIRST10.mega.graceMs + 1,
      shots,
      lastMegaShotAt: 2500,
    });
    expect(after).toEqual({ reachMul: 1, capBonus: 0 });
  });

  it('adds the surge on top', () => {
    const b = chainBoost({ ...base, t: 9000, shots: 9, surgeUntil: 10000 });
    expect(b.reachMul).toBe(FIRST10.surge.reachMul);
    expect(b.capBonus).toBe(FIRST10.surge.capBonus);
    const both = chainBoost({ ...base, t: 1000, surgeUntil: 5000 });
    expect(both.capBonus).toBe(FIRST10.mega.capBonus + FIRST10.surge.capBonus);
  });
});

describe('first ten seconds: the stamps', () => {
  it('escalates x2, x3, x4 to the cap', () => {
    expect([1, 2, 3, 99].map(stampMult)).toEqual([2, 3, 4, FIRST10.stamp.maxMult]);
  });

  it("stamps only the player's own chains in the first seconds", () => {
    expect(stampable(3, 2000, 500)).toBe(true);
    expect(stampable(1, 2000, 500)).toBe(false);
    expect(stampable(3, FIRST10.stamp.untilMs, 500)).toBe(false);
    expect(stampable(3, 2000, FIRST10.stamp.ownWindowMs + 1)).toBe(false);
  });

  it('throws fewer coins on a slow device', () => {
    expect(stampCoins(4, true)).toBeLessThan(stampCoins(4, false));
    expect(stampCoins(99, false)).toBe(FIRST10.stamp.coinsMax);
  });

  it('pops in past full size, holds, then fades out and ends', () => {
    const s = FIRST10.stamp;
    expect(stampLook(0)?.scale).toBeCloseTo(0);
    const peak = Math.max(...[0.3, 0.5, 0.7].map((k) => stampLook(s.inMs * k)?.scale ?? 0));
    expect(peak).toBeGreaterThan(1);
    expect(stampLook(s.inMs + 10)?.alpha).toBe(1);
    expect(stampLook(s.inMs + s.holdMs + s.outMs - 1)?.alpha ?? 1).toBeLessThan(0.05);
    expect(stampLook(s.inMs + s.holdMs + s.outMs)).toBeNull();
  });
});
