import { describe, expect, it } from 'vitest';

import { GRADE, LIFE, SKY_BANDS } from '../../src/r3d/look/air/air.data';
import {
  AT_REST,
  breathe,
  floaterCounts,
  noisePixels,
  skyTint,
} from '../../src/r3d/look/air/airRules';
import { NO_GRADE, gradeFor, skyStops, skyTint as sky } from '../../src/r3d/look/air/gradeRules';

describe('the air', () => {
  it('makes noise that is varied, in range and the same every time', () => {
    const a = noisePixels(32, 7);
    const b = noisePixels(32, 7);
    expect(a).toEqual(b);
    const g = Array.from({ length: 32 * 32 }, (_, i) => a[i * 4 + 1] ?? 0);
    expect(Math.max(...g) - Math.min(...g)).toBeGreaterThan(60);
  });

  it('is tileable: the first column follows the last as the neighbouring ones do', () => {
    const p = noisePixels(32, 3);
    const at = (x: number, y: number): number => p[(y * 32 + x) * 4] ?? 0;
    let wrap = 0;
    let inner = 0;
    for (let y = 0; y < 32; y++) {
      wrap += Math.abs(at(31, y) - at(0, y));
      inner += Math.abs(at(15, y) - at(16, y));
    }
    expect(wrap).toBeLessThan(inner * 2 + 64);
  });

  it('tints the sky cool above and warm at the horizon, and ends on its bands', () => {
    const top = skyTint(0);
    const horizon = skyTint(0.72);
    expect(top[2]).toBeGreaterThan(top[0] ?? 0);
    expect(horizon[0]).toBeGreaterThan(horizon[2] ?? 0);
    expect(skyTint(1)).toEqual(SKY_BANDS[SKY_BANDS.length - 1]?.rgb);
    expect(skyTint(-3)).toEqual(skyTint(0));
  });

  it('gives a weak device fewer floaters', () => {
    expect(floaterCounts(true).motes).toBeLessThan(floaterCounts(false).motes);
    expect(floaterCounts(true).petals).toBeLessThan(floaterCounts(false).petals);
    expect(floaterCounts(false).motes).toBeLessThanOrEqual(60);
  });

  it('is neutral with the switch off', () => {
    expect(gradeFor(false)).toBe(NO_GRADE);
    expect(gradeFor(true).on[0]).toBe(1);
    expect(gradeFor(true).dark[2]).toBeGreaterThan(gradeFor(true).dark[0] ?? 0);
    expect(skyStops(false)).toEqual([0, 1]);
    expect(sky(0.5, false)).toEqual([1, 1, 1]);
    expect(GRADE.light[0]).toBeGreaterThan(GRADE.light[2]);
  });

  it('breathes a little, never more than the stated drift, and is still when weak or charging', () => {
    let b = AT_REST;
    let peak = 0;
    for (let i = 0; i < 2400; i++) {
      b = breathe(b, i / 60, 16.7, false, 0);
      peak = Math.max(peak, Math.abs(b.x));
    }
    expect(peak).toBeGreaterThan(LIFE.x * 0.3);
    expect(peak).toBeLessThan(LIFE.x * 1.3);
    let w = AT_REST;
    for (let i = 0; i < 600; i++) w = breathe(w, i / 60, 16.7, true, 0);
    expect(Math.abs(w.x)).toBeLessThan(1e-9);
    let c = b;
    for (let i = 0; i < 600; i++) c = breathe(c, i / 60, 16.7, false, 0.1);
    expect(Math.abs(c.x)).toBeLessThan(1e-4);
  });
});
