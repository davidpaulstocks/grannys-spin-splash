import { describe, expect, it } from 'vitest';

import { WAVE_MS } from '../../src/scenes/carnival/carnival.data';
import {
  GG_ASSIST_SCALE,
  GG_GAP_MS,
  GG_HIT_MIN_R,
  GG_KNOCK_MAX,
  GG_R_MAX,
  GG_R_MIN,
} from '../../src/scenes/carnival/greatgong/greatGong.data';
import {
  armsAt,
  firstDelayMs,
  gongHitRadius,
  gongPay,
  gongRadius,
  humLevel,
  inWaveIntro,
  knockPlan,
  mayStart,
  nearBoss,
  nextGapMs,
  planGong,
  type GongGate,
} from '../../src/scenes/carnival/greatgong/greatGongRules';
import {
  PARTIAL_GAINS,
  PARTIAL_RATIOS,
  analyse,
  partialTau,
  peakBound,
} from '../../src/scenes/carnival/greatgong/greatGongSynth';

const ok: GongGate = {
  roundMs: 2 * WAVE_MS + 6000,
  retreat: false,
  playing: true,
  bossOnWall: false,
  swoopers: 0,
  sinceSwooperMs: 5000,
  gongUp: false,
};

describe('the Great Gong schedule', () => {
  it('arms only after two waves', () => {
    expect(armsAt(2 * WAVE_MS - 1)).toBe(false);
    expect(armsAt(2 * WAVE_MS)).toBe(true);
  });
  it('gaps run 35 to 50 s', () => {
    expect(nextGapMs(() => 0)).toBe(GG_GAP_MS[0]);
    expect(nextGapMs(() => 0.999999)).toBeCloseTo(GG_GAP_MS[1], -1);
    expect(GG_GAP_MS).toEqual([35000, 50000]);
    expect(firstDelayMs(() => 0)).toBeGreaterThan(0);
  });
  it('never starts in a wave intro, near the boss, in a boss or cage, with a swooper or a gong up', () => {
    expect(mayStart(ok)).toBe(true);
    expect(inWaveIntro(3 * WAVE_MS + 100)).toBe(true);
    expect(mayStart({ ...ok, roundMs: 3 * WAVE_MS + 100 })).toBe(false);
    expect(nearBoss(5 * WAVE_MS - 5000)).toBe(true);
    expect(mayStart({ ...ok, roundMs: 5 * WAVE_MS - 5000 })).toBe(false);
    expect(mayStart({ ...ok, retreat: true })).toBe(false);
    expect(mayStart({ ...ok, bossOnWall: true })).toBe(false);
    expect(mayStart({ ...ok, swoopers: 1 })).toBe(false);
    expect(mayStart({ ...ok, sinceSwooperMs: 100 })).toBe(false);
    expect(mayStart({ ...ok, gongUp: true })).toBe(false);
    expect(mayStart({ ...ok, playing: false })).toBe(false);
  });
});

describe('the Great Gong size, hit and pay', () => {
  it('is big and generous to hit', () => {
    expect(gongRadius(720, 560)).toBeLessThanOrEqual(GG_R_MAX);
    expect(gongRadius(100, 100)).toBe(GG_R_MIN);
    expect(gongHitRadius(10)).toBe(GG_HIT_MIN_R);
    expect(gongHitRadius(165)).toBeGreaterThan(gongHitRadius(104) - 1);
    expect(GG_ASSIST_SCALE).toBeGreaterThan(1);
  });
  it('pays more further along the journey', () => {
    expect(gongPay(10)).toBeGreaterThan(gongPay(0));
  });
  it('hums up, holds and eases off', () => {
    expect(humLevel(0)).toBe(0);
    expect(humLevel(0.5)).toBeGreaterThan(0.95);
    expect(humLevel(0.95)).toBeLessThan(humLevel(0.6));
    expect(humLevel(1)).toBe(0);
  });
});

describe('the Great Gong lane', () => {
  const box = { left: 0, right: 1280, top: 0, bottom: 700 };
  it('is slow and inside the safe play zone', () => {
    const plan = planGong(3, box, { left: 0, right: 1280 }, [], Math.random, 520);
    expect(plan).not.toBeNull();
    if (!plan) return;
    expect(plan.durS).toBeGreaterThanOrEqual(8.5);
    expect(plan.cy + plan.amp + plan.r * 1.1).toBeLessThanOrEqual(520 + 2);
    expect(['sine', 'dive']).toContain(plan.kind);
  });
});

describe('the shockwave', () => {
  const t = (x: number, y: number, solid = true, isBoss = false) => ({ x, y, solid, isBoss });
  it('knocks the nearest solid non-boss targets first, pushing away', () => {
    const plan = knockPlan([t(500, 0), t(100, 0), t(300, 0, false), t(200, 0, true, true)], {
      x: 0,
      y: 0,
    });
    expect(plan.map((k) => k.index)).toEqual([1, 0]);
    expect(plan[0]?.dx).toBeCloseTo(1);
    expect(plan[1]?.delayMs).toBeGreaterThan(plan[0]?.delayMs ?? 0);
  });
  it('caps the count', () => {
    const many = Array.from({ length: 40 }, (_, i) => t(i * 10 + 5, 0));
    expect(knockPlan(many, { x: 0, y: 0 })).toHaveLength(GG_KNOCK_MAX);
  });
});

describe('the gong sound', () => {
  it('is a bounded inharmonic partial set', () => {
    expect(PARTIAL_RATIOS.length).toBe(PARTIAL_GAINS.length);
    expect(PARTIAL_RATIOS.some((r) => !Number.isInteger(r))).toBe(true);
    expect(peakBound()).toBeLessThan(1.5);
    expect(partialTau(0)).toBeGreaterThan(partialTau(5));
  });
  it('analyses peak, NaN and decay', () => {
    const sr = 1000;
    const s = Array.from({ length: 6000 }, (_, i) => Math.exp(-i / sr / 0.5) * Math.sin(i / 3));
    const a = analyse(s, sr);
    expect(a.hasNaN).toBe(false);
    expect(a.peak).toBeLessThanOrEqual(1);
    expect(a.decayS).toBeGreaterThan(1.5);
    expect(analyse([0, NaN], sr).hasNaN).toBe(true);
  });
});
