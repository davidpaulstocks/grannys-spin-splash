import { describe, expect, it } from 'vitest';

import { CTL } from '../../src/scenes/carnival/controls/controls.data';
import { pullLimits, shapedAngle, smoothStep } from '../../src/scenes/carnival/controls/pullMap';
import { pullFrom, rangeFor } from '../../src/scenes/carnival/controls/slingRules';

const UP = -Math.PI / 2;

describe('pull limits', () => {
  it('full power is a comfortable 40 to 45% of the shorter side', () => {
    for (const [w, h] of [
      [720, 1280],
      [1560, 720],
      [1280, 720],
    ] as const) {
      const l = pullLimits(w, h);
      expect(l.fullPx / Math.min(w, h)).toBeGreaterThanOrEqual(0.4);
      expect(l.fullPx / Math.min(w, h)).toBeLessThanOrEqual(0.45);
      expect(l.minPx).toBeLessThan(l.fullPx * 0.2);
    }
  });
  it('a 414 px wide phone reaches full power at about 178 css px', () => {
    const l = pullLimits(720, 1280);
    expect((l.fullPx * 414) / 720).toBeGreaterThan(160);
    expect((l.fullPx * 414) / 720).toBeLessThan(190);
  });
});

describe('shaped angle', () => {
  const full = 300;
  it('straight back is straight up, and a small jitter does not move it', () => {
    expect(shapedAngle(0, full)).toBeCloseTo(UP);
    expect(shapedAngle(full * CTL.angleDeadFrac * 0.9, full)).toBeCloseTo(UP);
  });
  it('is gentle near straight up and reaches the maximum only at the edge', () => {
    const at = (s: number): number => Math.abs(shapedAngle(s * full, full) - UP);
    // The widest turn is the aim cone's edge (docs/GARDEN_METERHEAT_2026-12-29.md), however far the drag goes.
    const max = at(3);
    expect(max).toBeLessThanOrEqual(CTL.maxAngleRad);
    expect(at(0.25)).toBeLessThan(max * 0.15);
    expect(at(0.5)).toBeLessThan(max * 0.4);
    expect(at(1)).toBeCloseTo(max);
    expect(at(0.9)).toBeLessThan(max);
  });
  it('is symmetric and monotonic', () => {
    expect(shapedAngle(-120, full) - UP).toBeCloseTo(-(shapedAngle(120, full) - UP));
    let last = 0;
    for (let x = 0; x <= full; x += 10) {
      const a = Math.abs(shapedAngle(x, full) - UP);
      expect(a).toBeGreaterThanOrEqual(last);
      last = a;
    }
  });
});

describe('range from the pull', () => {
  const l = pullLimits(720, 1280);
  it('is lower in the first half of the pull and full only at the full pull', () => {
    const range = (frac: number): number =>
      rangeFor(pullFrom({ x: 0, y: 0 }, { x: 0, y: frac * l.fullPx }, false, l).power, 1000);
    expect(range(0.5)).toBeLessThan(400);
    expect(range(0.75)).toBeLessThan(800);
    expect(range(1)).toBe(1000);
    expect(range(0.5)).toBeGreaterThan(range(0.3));
  });
  it('smoothing moves toward the target without overshoot', () => {
    const a = smoothStep(0, 100, 16, CTL.smoothMs);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(100);
    expect(smoothStep(0, 100, 5000, CTL.smoothMs)).toBeCloseTo(100);
  });
});
