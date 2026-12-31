import { BACKDROP } from '../../src/scenes/carnival/readable/readable.data';
import { describe, expect, it } from 'vitest';

import { gradeFor, skyTint } from '../../src/r3d/look/air/gradeRules';
import { LOOKS, GLOBAL_GRADE_PLACES, type PlaceLook } from '../../src/r3d/look/air/placeLook.data';
import { driftTint, flatPixels, flatTint, followProgress, ownsGrade, progressOf } from '../../src/r3d/look/air/placeLookRules';
import { coinLightCap, glowsAsCoin } from '../../src/r3d/look/glow/glowRules';
import { laterWorldIds } from './placeLookIds';

describe('the per-place look', () => {
  it('has a row for every place and none is neutral', () => {
    for (const id of laterWorldIds()) expect(LOOKS[id], id).toBeDefined();
    for (const [id, l] of Object.entries(LOOKS)) expect(l.warm.join() === l.cool.join(), id).toBe(false);
  });
  it('multiplies by at most 1 and drifts toward the row', () => {
    for (const id of Object.keys(LOOKS)) for (const v of [0, 0.5, 1]) for (const c of flatTint((LOOKS[id] as PlaceLook), v)) expect(c).toBeLessThanOrEqual(1);
    expect(driftTint('haunted', 0)).toEqual([1, 1, 1]);
    expect(driftTint('haunted', 1)[0]).toBeLessThan(0.9);
    expect(flatPixels((LOOKS.sea as PlaceLook), 4, 4).length).toBe(64);
  });
  it('grades a stage place by its row and the Garden by its own', () => {
    expect(ownsGrade('kitchen')).toBe(true);
    for (const g of GLOBAL_GRADE_PLACES) expect(ownsGrade(g)).toBe(false);
    const k = gradeFor(true, 'kitchen');
    // The readable-targets calm (`readable/`) darkens every stage's grade a little.
    expect(k.light[0]).toBeCloseTo((LOOKS.kitchen?.warm[0] ?? 0) * BACKDROP.dim);
    expect(skyTint(0)[2]).toBeGreaterThan(0);
    gradeFor(true, 'garden');
  });
  it('follows progress and picks coins', () => {
    expect(progressOf(1, 5, false)).toBe(0);
    expect(progressOf(2, 5, true)).toBe(1);
    expect(followProgress(0, 1, 1)).toBeGreaterThan(0);
    expect(glowsAsCoin(31, 'carn_pc_0')).toBe(true);
    expect(glowsAsCoin(50, 'carn_pc_0')).toBe(false);
    expect(coinLightCap(true)).toBeLessThan(coinLightCap(false));
  });
});
