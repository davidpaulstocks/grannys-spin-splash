import { describe, expect, it } from 'vitest';

import { easyAngle, tapOnLauncher } from '../../src/scenes/carnival/easyaim/easyRules';
import { EASY_AIM } from '../../src/scenes/carnival/easyaim/easyaim.data';
import { pullFrom } from '../../src/scenes/carnival/controls/slingRules';
import { featureOn } from '../../src/systems/featureSwitch';

const UP = -Math.PI / 2;
const deg = (r: number): number => ((r - UP) * 180) / Math.PI;
const FULL = 400;

describe('easy aim', () => {
  it('a short pull goes straight up even with sideways drag', () => {
    expect(easyAngle(60, 20, FULL, true)).toBe(UP);
    expect(easyAngle(-60, 30, FULL, true)).toBe(UP);
  });
  it('where the full pull is short (a low start) a 55 CSS px pull is still straight up', () => {
    expect(easyAngle(40, 38, 90, true, 1)).toBe(UP);
    expect(easyAngle(40, 38, 90, true, 1)).toBe(UP);
  });
  it('a wobbling thumb on a long pull stays vertical', () => {
    expect(easyAngle(40, 300, FULL, true)).toBe(UP);
    expect(easyAngle(-45, 320, FULL, true)).toBe(UP);
  });
  it('a deliberate diagonal pull turns, gently and the right way', () => {
    const a = deg(easyAngle(150, 220, FULL, true));
    expect(a).toBeGreaterThan(5);
    expect(a).toBeLessThan(38);
    expect(deg(easyAngle(-150, 220, FULL, true))).toBeCloseTo(-a, 6);
  });
  it('an extreme pull is capped to the cone', () => {
    for (const portrait of [true, false]) {
      const max = EASY_AIM.maxRad[portrait ? 'upright' : 'sideways'];
      for (const dx of [-4000, -800, 800, 4000])
        expect(Math.abs(easyAngle(dx, 20, 3000, portrait) - UP)).toBeLessThanOrEqual(max + 1e-9);
      expect(Math.abs(easyAngle(1000, 100, 1000, portrait) - UP)).toBeCloseTo(max, 6);
    }
  });
  it('grows steadily with the sideways share', () => {
    let prev = 0;
    for (let dx = 0; dx <= 300; dx += 20) {
      const a = Math.abs(easyAngle(dx, 200, FULL, true) - UP);
      expect(a).toBeGreaterThanOrEqual(prev - 1e-12);
      prev = a;
    }
  });
  it('only a finger (limits.easy) uses it; power curve is unchanged', () => {
    const lim = { minPx: 20, fullPx: FULL };
    const a = { x: 100, y: 100 };
    const pt = { x: 40, y: 330 };
    const plain = pullFrom(a, pt, false, { ...lim, angleFullPx: 150 });
    const easy = pullFrom(a, pt, false, { ...lim, easy: true });
    expect(easy.power).toBe(plain.power);
    expect(easy.length).toBe(plain.length);
    expect(Math.abs(easy.angle - UP)).toBeLessThan(Math.abs(plain.angle - UP));
  });
  it('a tap on the launcher is detected, one far off is not', () => {
    expect(tapOnLauncher(205, 700, { x: 200, y: 690 }, 60)).toBe(true);
    expect(tapOnLauncher(300, 300, { x: 200, y: 690 }, 60)).toBe(false);
  });
  it('the kill switch turns it off', () => {
    expect(featureOn('easyaim', true, '?easyaim=0', true)).toBe(false);
    expect(featureOn('easyaim', true, '', true)).toBe(true);
  });
});
