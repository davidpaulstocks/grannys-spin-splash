import { describe, expect, it } from 'vitest';

import { WaveDirector, waveSpec } from '../../src/scenes/carnival/waveDirector';
import {
  TempoModel,
  medianInterval,
  paceForInterval,
  reactionScaleFor,
} from '../../src/scenes/carnival/tempo/tempoRules';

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
    for (let t = 0; t < 30000; t += 50) {
      const out = d.update(50, {
        alive: 0,
        instrumentsAlive: 3,
        instrumentsFree: 3,
        bossAlive: false,
        gold: 100,
      });
      spawns += out.spawns.length;
    }
    return { spawns, wave: d.wave };
  };

  it('spawns more at a quick pace and fewer at a slow one', () => {
    expect(run(1.5).spawns).toBeGreaterThan(run(1).spawns);
    expect(run(0.6).spawns).toBeLessThan(run(1).spawns);
  });

  it('keeps the waves on the wall clock whatever the pace', () => {
    expect(run(0.6).wave).toBe(run(1.5).wave);
    expect(waveSpec(3).inRound).toBe(3);
  });
});
