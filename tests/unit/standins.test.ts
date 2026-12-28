/** The painted stand-ins: how a cloud and its rain move, and that every picture exists and is small. */

import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  cloudPose,
  laneOf,
  streakAlpha,
  trailStep,
} from '../../src/scenes/carnival/standins/cloudRules';
import {
  CLOUD_LOOK,
  FAIR_CLOUDS,
  PAINT_OVERS,
  RAIN_CLOUDS,
  RAIN_LOOK,
} from '../../src/scenes/carnival/standins/standins.data';

const PICTURES = [...RAIN_CLOUDS, ...FAIR_CLOUDS, ...PAINT_OVERS];

describe('stand-in pictures', () => {
  it('are all there, each named once, and under 100 KB together', () => {
    const files = PICTURES.map((p) => join('public', p.path));
    for (const f of files) expect(existsSync(f), f).toBe(true);
    expect(new Set(PICTURES.map((p) => p.key)).size).toBe(PICTURES.length);
    expect(files.reduce((n, f) => n + statSync(f).size, 0)).toBeLessThan(100 * 1024);
  });
});

describe('cloudPose', () => {
  it('puffs up from small, past its size, and settles', () => {
    const { popS, popFrom } = CLOUD_LOOK;
    expect(cloudPose(0, 0).size).toBeCloseTo(popFrom, 5);
    expect(cloudPose(popS * 0.7, 0).size).toBeGreaterThan(1);
    expect(cloudPose(popS, 0).size).toBeCloseTo(1, 5);
    expect(cloudPose(3, 0).size).toBeCloseTo(1, 5);
  });
  it('only ever bobs, breathes and rocks a little', () => {
    for (let t = 0; t < 6; t += 0.05) {
      const p = cloudPose(t, 1.3);
      expect(Math.abs(p.dy)).toBeLessThanOrEqual(CLOUD_LOOK.bobPx);
      expect(Math.abs(p.rot)).toBeLessThanOrEqual(CLOUD_LOOK.rockRad);
      expect(p.sx + p.sy).toBeCloseTo(2, 5);
    }
  });
});

describe('trailStep', () => {
  it('trails behind a drift, never far, and comes back at rest', () => {
    let lag = 0;
    for (let i = 0; i < 200; i++) lag = trailStep(lag, 5000, 0.016);
    expect(lag).toBeLessThan(0);
    expect(lag).toBeGreaterThanOrEqual(-CLOUD_LOOK.lagMaxPx);
    for (let i = 0; i < 300; i++) lag = trailStep(lag, 0, 0.016);
    expect(lag).toBeCloseTo(0, 1);
  });
});

describe('the rain', () => {
  it('spreads its lanes over the column, each its own pace', () => {
    const n = RAIN_LOOK.streaks;
    const lanes = Array.from({ length: n }, (_, i) => laneOf(i, n));
    for (const l of lanes) {
      expect(Math.abs(l.at)).toBeLessThanOrEqual(0.5);
      expect(l.pace).toBeGreaterThanOrEqual(RAIN_LOOK.slow);
      expect(l.pace).toBeLessThanOrEqual(RAIN_LOOK.fast);
    }
    expect(new Set(lanes.map((l) => l.start.toFixed(3))).size).toBe(n);
  });
  it('fades in under the cloud and is gone at the front of the rain', () => {
    expect(streakAlpha(0, 200)).toBe(0);
    expect(streakAlpha(100, 200)).toBe(1);
    expect(streakAlpha(200, 200)).toBe(0);
    expect(streakAlpha(260, 200)).toBe(0);
  });
});
