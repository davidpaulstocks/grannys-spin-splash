/** The power spin: the gauge, what a pull pays, and that it never touches where the wheel lands (docs/WHEEL_SKILL_AND_BUY_AGENCY_2026-12-31.md, section 1). */
import { describe, expect, it } from 'vitest';

import { GAUGE } from '../../src/scenes/carnival/powermeter/gauge.data';
import { litSegments } from '../../src/scenes/carnival/powermeter/gaugeRules';
import { CHARGE, TOTAL_CAP_MS } from '../../src/scenes/carnival/reward/reward.data';
import { timesFor, totalMs } from '../../src/scenes/carnival/reward/rewardRules';
import { finishFor } from '../../src/scenes/carnival/wheel/spin/finishRules';
import {
  bonusFor,
  coinsFor,
  coinTimes,
  GAUGE_SPAN,
  gaugeSide,
  gaugeSpot,
  hurriedTimes,
  loudnessFor,
  maxPull,
  powerLook,
  purseShown,
  turnsFor,
} from '../../src/scenes/carnival/wheel/spin/powerRules';
import {
  PEG_COINS,
  POWER_SPIN,
  PULL,
  SPIN,
  WHEEL_GAUGE,
} from '../../src/scenes/carnival/wheel/spin/spin.data';
import { SpinRun } from '../../src/scenes/carnival/wheel/spin/SpinRun';
import { nearest } from '../../src/scenes/carnival/wheel/upliftRules';

const UP = 3100;
const newRun = (o: { spin?: number; gold?: boolean; first?: boolean; winner?: number } = {}) =>
  new SpinRun({
    n: 8,
    winner: o.winner ?? 3,
    finish: finishFor(o.spin ?? 1, o.gold ?? false, o.first ?? false),
    first: o.first ?? false,
    reduced: false,
    startMs: 2740,
    upMs: UP,
  });

/** A run pulled to `charge` by the finger and let go. */
function pulled(charge: number, o: Parameters<typeof newRun>[0] = {}): SpinRun {
  const r = newRun(o);
  r.step(UP + 10);
  r.press();
  r.drag(charge * PULL.dragPx);
  r.release();
  return r;
}

function untouched(first: boolean): { run: SpinRun; landedAt: number; most: number } {
  const run = newRun({ first });
  let most = 0;
  let t = UP;
  for (; run.beat !== 'landed'; t += 4) {
    run.step(t);
    most = Math.max(most, run.drawn);
  }
  return { run, landedAt: t, most };
}

describe('what a pull pays', () => {
  it('is nothing up to five segments, then a quarter, a half and all of a tenth of the price', () => {
    const at = (segments: number): number => segments / GAUGE.segments;
    for (let i = 0; i <= 5; i++) expect(bonusFor(at(i), 10000)).toBe(0);
    expect([6, 7, 8].map((i) => bonusFor(at(i), 10000))).toEqual([250, 500, 1000]);
    expect([6, 7, 8].map((i) => coinsFor(at(i)))).toEqual([3, 6, 12]);
    expect([6, 7, 8].map((i) => coinsFor(at(i), true))).toEqual([2, 3, 6]);
  });

  it('is nothing for a tap, all of it at MAX, and never over the cap', () => {
    expect(litSegments(CHARGE.tap)).toBe(5);
    expect(bonusFor(CHARGE.tap, 99999)).toBe(0);
    expect(maxPull(GAUGE.maxAt)).toBe(true);
    expect(maxPull(0.95)).toBe(false);
    for (let c = 0; c <= 1; c += 0.001)
      expect(bonusFor(c, 7777)).toBeLessThanOrEqual(7777 * POWER_SPIN.share);
    expect(bonusFor(1, 0)).toBe(0);
  });
});

describe('the pull and the landing', () => {
  it('lands on the same world, with the same finish, at every charge over 1,000 spins', () => {
    for (let spin = 1; spin <= 1000; spin++) {
      const o = { spin, gold: spin % 11 === 0, winner: spin % 8 };
      const charge = (spin % 101) / 100;
      const [some, weak, full] = [charge, 0.2, 1].map((c) => pulled(c, o)) as [
        SpinRun,
        SpinRun,
        SpinRun,
      ];
      for (const r of [some, weak, full]) {
        expect(nearest(8, r.plan?.to ?? 0)).toBe(o.winner);
        expect(r.plan?.finish).toBe(full.plan?.finish);
      }
      expect(coinsFor(some.charge)).toBe(coinsFor(pulled(charge, { spin: 1 }).charge));
    }
  });

  it('gives three turns up to a tap, five at MAX, longer and louder', () => {
    expect([0, 0.3, CHARGE.tap].map(turnsFor)).toEqual([3, 3, 3]);
    expect(turnsFor(0.7)).toBeCloseTo(3.5);
    expect(turnsFor(1)).toBe(5);
    expect(powerLook(CHARGE.tap, false, false, false)).toMatchObject({ turns: 3, spinMs: 1650 });
    expect(powerLook(1, false, false, false)).toMatchObject({
      turns: 5,
      spinMs: 2200,
      sparks: true,
    });
    expect(powerLook(1, false, true, false).turns).toBe(CHARGE.reducedTurns);
    expect(loudnessFor(CHARGE.tap)).toBe(1);
    expect(loudnessFor(1)).toBe(POWER_SPIN.loudest);
  });
});

describe('an untouched wheel', () => {
  it('pulls itself all the way on a first win, and is paid', () => {
    const { run, landedAt, most } = untouched(true);
    expect(most).toBeGreaterThan(GAUGE.maxAt);
    expect(run.charge).toBe(1);
    expect(coinsFor(run.charge)).toBe(12);
    const t = timesFor(true);
    const spent = landedAt - UP - t.readyMs - t.spinMs;
    expect(totalMs(true) + spent).toBeLessThanOrEqual(TOTAL_CAP_MS.first + 8);
  });

  it('later pulls itself as a tap does, for nothing, and is no longer than it was', () => {
    const { run, landedAt } = untouched(false);
    expect(run.charge).toBe(CHARGE.tap);
    expect(bonusFor(run.charge, 50000)).toBe(0);
    const t = timesFor(false);
    expect(landedAt - UP).toBeLessThanOrEqual(t.readyMs + t.spinMs + 8);
  });
});

describe('the coins', () => {
  it('leave one a peg in the fast part, and are home before the wheel lands', () => {
    for (const [charge, n] of [
      [1, 12],
      [0.85, 6],
      [0.7, 3],
    ] as const) {
      const r = pulled(charge);
      const ms = r.plan?.ms ?? 0;
      const times = coinTimes(r.pegs, ms, n);
      expect(times).toHaveLength(n);
      expect(new Set(times).size).toBe(n);
      for (const t of times) expect(r.pegs).toContain(t);
      expect(times.at(-1)).toBeLessThanOrEqual(ms * SPIN.fast);
      expect((times.at(-1) ?? 0) + PEG_COINS.flyMs).toBeLessThan(ms);
    }
  });

  it('are all thrown on a wheel with few pegs, and at once on a hurried one', () => {
    expect(coinTimes([50, 200, 900], 1000, 6)).toEqual([50, 50, 50, 200, 200, 200]);
    expect(coinTimes([], 1000, 3)).toEqual([0, 0, 0]);
    expect(hurriedTimes([10, 400, 500, 800], 420)).toEqual([10, 400, 420, 435]);
  });

  it('bring the purse to exactly what was banked', () => {
    expect([0, 6, 12].map((n) => purseShown(100, 350, n, 12))).toEqual([100, 225, 350]);
  });
});

describe('where the gauge stands', () => {
  it('is clear of the knob and the edges on either side, upright and sideways', () => {
    for (const [w, h] of [
      [720, 1560],
      [720, 1280],
      [889, 1280],
      [1280, 720],
      [1560, 720],
    ] as const) {
      const s = { left: 640 - w / 2, right: 640 + w / 2, top: 360 - h / 2, bottom: 360 + h / 2 };
      const knob = { x: 640, y: s.bottom - (h > w ? 140 : 82) };
      const clear = h > w ? WHEEL_GAUGE.tall.clearPx : WHEEL_GAUGE.wide.clearPx;
      for (const side of [1, -1] as const) {
        const g = gaugeSpot(s, knob, side);
        const left = g.x - (GAUGE.lengthPx / 2) * g.scale;
        const right = left + GAUGE_SPAN * g.scale;
        expect(g.scale).toBeGreaterThan(0.7);
        expect(side > 0 ? left - knob.x : knob.x - right).toBeGreaterThanOrEqual(clear - 1e-6);
        expect(left).toBeGreaterThanOrEqual(s.left + 14);
        expect(right).toBeLessThanOrEqual(s.right - 14);
        expect(g.y + (GAUGE.thicknessPx / 2) * g.scale).toBeLessThan(s.bottom - 16);
      }
    }
    expect([-80, 0, 40].map(gaugeSide)).toEqual([1, 1, 1]);
    expect(gaugeSide(120)).toBe(-1);
  });
});
