import { afterEach, describe, expect, it } from 'vitest';

import type { FlightSpec } from '../../src/scenes/carnival/ammo/ammo.types';
import { DECOY_LOOK, freeSlot, lookFor } from '../../src/scenes/carnival/ammo/ammoRules';
import { impactS } from '../../src/scenes/carnival/ammo/warnRules';
import { CHANCE, DAZE, DECOYS, MARK } from '../../src/scenes/carnival/bossread2/bossClear.data';
import { forceBossClear } from '../../src/scenes/carnival/bossread2/bossClearOn';
import {
  bubbleAt,
  bubblePop,
  chance,
  chanceRing,
  dazed,
  markAt,
  marksNow,
  markSpot,
  orbitAt,
  starAt,
  type BossNow,
} from '../../src/scenes/carnival/bossread2/clearRules';

const worn: BossNow = {
  share: 0.2,
  fighting: true,
  winding: false,
  standing: false,
  open: true,
  guards: false,
};

const flight = (x: number): FlightSpec => ({
  from: { x: 0, y: 0 },
  via: { x: 0, y: 0 },
  entry: { x, y: 500 },
  to: { x, y: 700 },
  warnS: 1.5,
  diveS: 0.5,
  aimed: true,
  reachPx: 0,
  side: 1,
  seed: 0,
});
const coming = (x: number, left = 0.4) => {
  const f = flight(x);
  return { on: true, warn: true, flight: f, t: impactS(f) - left };
};

afterEach(() => forceBossClear(null));

describe('a dazed boss', () => {
  it('is worn, fighting, not winding up and not making a stand', () => {
    expect(dazed(worn)).toBe(true);
    expect(dazed({ ...worn, share: 0.8 })).toBe(false);
    expect(dazed({ ...worn, winding: true })).toBe(false);
    expect(dazed({ ...worn, standing: true })).toBe(false);
    expect(dazed({ ...worn, fighting: false })).toBe(false);
  });
  it('calls the shot in while it counts: dazed, or a guard just come down', () => {
    expect(chance(worn)).toBe(true);
    expect(chance({ ...worn, open: false })).toBe(false);
    expect(chance({ ...worn, share: 1 })).toBe(false);
    expect(chance({ ...worn, share: 1, guards: true })).toBe(true);
    expect(chance({ ...worn, winding: true, guards: true })).toBe(false);
    expect(chance({ ...worn, standing: true, guards: true })).toBe(false);
  });
  it('has stars spread round one flat ring, near ones in front, never seen edge on', () => {
    for (let t = 0; t < 4; t += 0.13)
      for (let i = 0; i < DAZE.stars; i++) {
        const s = starAt(i, DAZE.stars, t);
        expect(s.x ** 2 + (s.y / DAZE.flat) ** 2).toBeCloseTo(1);
        expect(s.near > 0.5).toBe(s.y > 0);
        expect(s.wide).toBeGreaterThan(0.4);
      }
  });
  it('keeps them over his head and under the boss plate', () => {
    const w = { x: 40, y: 200, r: 50 };
    expect(orbitAt(w, 280, 375, 0).y).toBeLessThan(w.y - w.r);
    // A weak point on his middle: the stars are still at his head.
    expect(orbitAt({ ...w, y: 280 }, 280, 375, 0).y).toBeCloseTo(280 - 375 * DAZE.headShare);
    expect(orbitAt(w, 280, 375, 190).y).toBe(190 + DAZE.underBarPx);
  });
  it('has rings that only ever close in, and never jump', () => {
    let was = chanceRing(0, 2, 0);
    for (let t = 0.01; t < CHANCE.periodS; t += 0.01) {
      const now = chanceRing(0, 2, t);
      expect(now.r).toBeLessThanOrEqual(was.r);
      expect(now.r).toBeGreaterThanOrEqual(CHANCE.to - 1e-9);
      was = now;
    }
    expect(was.alpha).toBeLessThan(0.1);
  });
});

describe('the bubble of a stand', () => {
  it('forms from nothing, holds near its size, thins with each throw and stays seen', () => {
    expect(bubbleAt(0, Infinity, 5, 5).alpha).toBe(0);
    expect(bubbleAt(0, Infinity, 5, 5).sx).toBeCloseTo(0);
    for (let ms = 500; ms < 4000; ms += 50) {
      const b = bubbleAt(ms, Infinity, 5, 5);
      expect(b.sx).toBeGreaterThan(0.95);
      expect(b.sx).toBeLessThan(1.05);
      expect(b.alpha).toBe(1);
    }
    expect(bubbleAt(900, 0.2, 1, 5).alpha).toBeLessThan(bubbleAt(900, 0.2, 4, 5).alpha);
    expect(bubbleAt(900, 0.2, 1, 5).alpha).toBeGreaterThan(0.5);
  });
  it('bursts and is gone', () => {
    expect(bubblePop(0)).toMatchObject({ alpha: 1, done: false });
    expect(bubblePop(1000)).toMatchObject({ alpha: 0, done: true });
  });
});

describe('landing marks', () => {
  it('are one a spot and two at most, soonest first', () => {
    const list = [
      coming(0, 0.6),
      coming(MARK.apartPx / 2, 0.3),
      coming(400, 0.5),
      coming(800, 0.7),
    ];
    expect(marksNow(list).map((w) => w.index)).toEqual([1, 2]);
  });
  it('lie before the launcher on the way in, whole as the missile gets there, then let go', () => {
    const f = flight(300);
    expect(markSpot(f).y).toBeGreaterThan(f.entry.y);
    expect(markSpot(f).y).toBeLessThan((f.entry.y + f.to.y) / 2);
    const over = f.diveS * (1 - MARK.along);
    expect(markAt(f, over)).toEqual({ fill: 1, alpha: MARK.alpha });
    expect(markAt(f, 0).alpha).toBe(0);
    expect(markAt(f, over + 0.3).fill).toBeLessThan(1);
  });
  it('are only for missiles that will really hit', () => {
    expect(marksNow([{ ...coming(0), warn: false }])).toEqual([]);
  });
});

describe('harmless missiles', () => {
  const live = (threat: boolean, n: number) =>
    Array.from({ length: n }, () => ({ on: true, threat }));
  const free = { on: false, threat: true };

  it('never fill the air, and never keep a real one out', () => {
    forceBossClear(true);
    const full = [...live(false, DECOYS.cap), free];
    expect(freeSlot(full, false)).toBeUndefined();
    expect(freeSlot(full, true)).toBe(free);
    expect(freeSlot([...live(true, 6), free], false)).toBe(free);
    expect(lookFor(false).trailEvery).toBe(Infinity);
  });
  it('are as they were with the switch off', () => {
    forceBossClear(false);
    expect(freeSlot([...live(false, 9), free], false)).toBe(free);
    expect(lookFor(false)).toBe(DECOY_LOOK);
  });
});
