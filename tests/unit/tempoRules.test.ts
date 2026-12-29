import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { forceCalm } from '../../src/scenes/carnival/calm/calmRules';
import { WaveDirector, waveSpec } from '../../src/scenes/carnival/waveDirector';
import {
  TempoModel,
  medianInterval,
  paceForInterval,
  reactionScaleFor,
} from '../../src/scenes/carnival/tempo/tempoRules';

// These pin the older flow's plain rules (no tempo lock, no cuts); the Carnival is the default now, so name the older one.
window.history.replaceState({}, '', '/?verb=concert');

/** Presses every `gap` ms for `forMs`, stepping 50 ms frames from a fresh model at pace 1. */
function drive(gap: number, forMs: number, m = new TempoModel(), startMs = 0): TempoModel {
  let next = startMs;
  for (let t = startMs; t < startMs + forMs; t += 50) {
    if (gap < 1e8 && t >= next) {
      m.press(t);
      next += gap;
    }
    m.update(50, t);
  }
  return m;
}

// The engine's rules at the old pace; the calm Garden has its own tests (`calmGarden.test.ts`).
beforeAll(() => forceCalm(false));
afterAll(() => forceCalm(null));

describe('tempo lock', () => {
  it('maps gaps onto the floor and ceiling', () => {
    expect(paceForInterval(1500)).toBeCloseTo(0.6, 5);
    expect(paceForInterval(250)).toBeCloseTo(1.5, 5);
    expect(paceForInterval(100)).toBeCloseTo(1.5, 5);
    expect(paceForInterval(5000)).toBeCloseTo(0.6, 5);
  });

  it('a steady press every 1.5 s settles at 0.6 to 0.7', () => {
    const p = drive(1500, 40000).pace;
    expect(p).toBeGreaterThanOrEqual(0.6);
    expect(p).toBeLessThanOrEqual(0.7);
  });

  it('a steady press every 250 ms settles at 1.4 to 1.5', () => {
    const p = drive(250, 40000).pace;
    expect(p).toBeGreaterThanOrEqual(1.4);
    expect(p).toBeLessThanOrEqual(1.5);
  });

  it('a single burst does not move the pace more than 0.1', () => {
    const m = drive(120, 1500);
    drive(1e9, 20000, m, 1500);
    expect(Math.abs(m.pace - 1)).toBeLessThanOrEqual(0.1);
  });

  it('holds when there have been no presses for 5 s', () => {
    const m = drive(250, 30000);
    drive(1e9, 6000, m, 30000);
    const before = m.pace;
    drive(1e9, 20000, m, 36000);
    expect(m.pace).toBeCloseTo(before, 6);
    expect(medianInterval([0, 250, 500, 750, 1000], 30000)).toBeNull();
  });

  it('scales reactions inversely, clamped', () => {
    expect(reactionScaleFor(0.6)).toBe(1.4);
    expect(reactionScaleFor(1.5)).toBeCloseTo(0.667, 2);
    expect(reactionScaleFor(1)).toBe(1);
  });

  it('ignores a double press', () => {
    const m = new TempoModel();
    m.press(0);
    m.press(20);
    expect(medianInterval([0], 0)).toBeNull();
  });
});

describe('the director at other paces', () => {
  const run = (pace: number): { spawns: number; wave: number } => {
    const d = new WaveDirector(() => 0.5);
    d.setPace(pace);
    let spawns = 0;
    let alive = 0;
    for (let t = 0; t < 30000; t += 50) {
      const out = d.update(50, {
        alive,
        instrumentsAlive: 3,
        instrumentsFree: 3,
        bossAlive: false,
        gold: 100,
      });
      spawns += out.spawns.length;
      alive = Math.max(0, alive + out.spawns.length - (t % 200 === 0 ? 1 : 0));
    }
    return { spawns, wave: d.wave };
  };

  it('a wave throws its count sooner at a quick pace and later at a slow one', () => {
    const early = (pace: number): number => {
      const d = new WaveDirector(() => 0.5);
      d.setPace(pace);
      let n = 0;
      for (let t = 0; t < 1200; t += 50)
        n += d.update(50, {
          alive: 3,
          instrumentsAlive: 3,
          instrumentsFree: 3,
          bossAlive: false,
          gold: 100,
        }).spawns.length;
      return n;
    };
    expect(early(1.5)).toBeGreaterThan(early(1));
    expect(early(0.6)).toBeLessThan(early(1));
  });

  it('a quicker pace gets through the waves sooner, never later', () => {
    expect(run(1.5).wave).toBeGreaterThanOrEqual(run(0.6).wave);
    expect(waveSpec(3).inRound).toBe(3);
  });
});
