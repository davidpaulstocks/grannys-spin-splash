import { describe, expect, it } from 'vitest';
import {
  blendScore,
  blends,
  calmGrade,
  contrastRatio,
  hueDistance,
  inkScale,
  isSmall,
  luminance,
  smallAllowed,
  weakRingDepth,
} from '../../src/scenes/carnival/readable/readableRules';
import { clearLane } from '../../src/scenes/carnival/readable/treeRules';
import { BACKDROP, BOSS_CLUTTER, RIM, TREE } from '../../src/scenes/carnival/readable/readable.data';
import { featureOn } from '../../src/systems/featureSwitch';

describe('blend metric', () => {
  it('luminance and ratio', () => {
    expect(luminance([0, 0, 0])).toBe(0);
    expect(luminance([255, 255, 255])).toBeCloseTo(1, 5);
    expect(contrastRatio([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 3);
    expect(contrastRatio([90, 120, 60], [90, 120, 60])).toBe(1);
  });
  it('hue distance wraps', () => {
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(0, 180)).toBe(180);
  });
  it('a green minion on dark green foliage blends; an orange pumpkin on it does not', () => {
    const foliage: [number, number, number] = [70, 110, 50];
    expect(blends([80, 125, 55], foliage)).toBe(true);
    expect(blends([235, 130, 30], foliage)).toBe(false);
    expect(blendScore([235, 130, 30], foliage)).toBeLessThan(blendScore([80, 125, 55], foliage));
  });
  it('a pale creature on a dark backdrop stands out whatever the hue', () => {
    expect(blends([240, 235, 200], [50, 80, 40])).toBe(false);
  });
  it('is symmetric in its inputs', () => {
    const a: [number, number, number] = [200, 90, 60];
    const b: [number, number, number] = [90, 120, 60];
    expect(blendScore(a, b)).toBeCloseTo(blendScore(b, a), 6);
  });
});

describe('boss fight caps', () => {
  it('only small things up to the cap while a boss is out', () => {
    expect(smallAllowed(BOSS_CLUTTER.smalls - 1, true, true)).toBe(true);
    expect(smallAllowed(BOSS_CLUTTER.smalls, true, true)).toBe(false);
    expect(smallAllowed(50, false, true)).toBe(true);
    expect(smallAllowed(50, true, false)).toBe(true);
  });
  it('a singer or a giant is never counted', () => {
    expect(isSmall('singer')).toBe(false);
    expect(isSmall('giant')).toBe(false);
    expect(isSmall('plain')).toBe(true);
  });
  it('the weak ring rises over the clutter, never falls, and is unchanged when off', () => {
    expect(weakRingDepth(12, true)).toBe(BOSS_CLUTTER.weakRingDepth);
    expect(weakRingDepth(40, true)).toBe(40);
    expect(weakRingDepth(12, false)).toBe(12);
  });
});

describe('look', () => {
  it('thickens the ink only with the switch on', () => {
    expect(inkScale(true)).toBe(RIM.inkScale);
    expect(inkScale(false)).toBe(1);
  });
  it('calms the grade, and leaves an off grade and the switch-off alone', () => {
    const g = { on: [1, 0.93, 0.2, 0.7] as const, light: [1, 1, 1], dark: [1, 1, 1] };
    const c = calmGrade(g, true);
    expect(c.on[1]).toBeCloseTo(0.93 * BACKDROP.sat, 6);
    expect(c.light[0]).toBeCloseTo(BACKDROP.dim, 6);
    expect(calmGrade(g, false)).toBe(g);
    const off = { on: [0, 1, 0, 1] as const, light: [1, 1, 1], dark: [1, 1, 1] };
    expect(calmGrade(off, true)).toBe(off);
  });
  it('moves the tree only', () => {
    const own = [
      { id: 'bush', x: -0.72, z: 0.05, h: 0.1 },
      { id: 'tree', x: 0.5, z: 0.02, h: 0.25 },
    ];
    const out = clearLane(own, true, true);
    expect(out[0]).toBe(own[0]);
    expect(out[1]).toMatchObject({ id: 'tree', x: TREE.tall.x, h: TREE.tall.h });
    expect(clearLane(own, true, false)).toBe(own);
  });
  it('has a test-link kill switch', () => {
    expect(featureOn('readable', true, '?readable=0', true)).toBe(false);
  });
});
