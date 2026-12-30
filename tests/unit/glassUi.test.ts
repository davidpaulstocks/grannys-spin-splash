import { describe, expect, it } from 'vitest';

import { featureOn } from '../../src/systems/featureSwitch';
import { GLASS_UI_ON, GLASS_UI_PARAM, NUMBER, STEP } from '../../src/ui/glass/glass.data';
import {
  baselineDrop,
  cornerFor,
  layBig,
  onGrid,
  rollPose,
  rollStep,
  splitUnit,
} from '../../src/ui/glass/glassRules';

const big = (text: string, w = 10): { ch: string; w: number; small: boolean }[] =>
  [...text].map((ch) => ({ ch, w, small: false }));

describe('glass: sizes', () => {
  it('rounds up to the 8 px grid', () => {
    expect(onGrid(0)).toBe(0);
    expect(onGrid(1)).toBe(STEP);
    expect(onGrid(16)).toBe(16);
    expect(onGrid(137)).toBe(144);
  });
  it('never rounds a corner past half the shorter side', () => {
    expect(cornerFor(200, 40, 24)).toBe(20);
    expect(cornerFor(200, 100, 24)).toBe(24);
  });
});

describe('glass: big numbers', () => {
  it('splits a unit off its number', () => {
    expect(splitUnit('125K')).toEqual({ main: '125', unit: 'K' });
    expect(splitUnit('2.5M')).toEqual({ main: '2.5', unit: 'M' });
    expect(splitUnit('3,365')).toEqual({ main: '3,365', unit: '' });
  });
  it('gives every digit one cell, so a counting number stays still', () => {
    const ones = layBig(big('111', 5), 20, 4, 'right');
    const eights = layBig(big('888', 20), 20, 4, 'right');
    expect(ones).toEqual(eights);
  });
  it('is anchored on the side asked for', () => {
    const g = big('12');
    expect(Math.max(...layBig(g, 10, 4, 'right').xs)).toBeLessThan(0);
    expect(Math.min(...layBig(g, 10, 4, 'left').xs)).toBeGreaterThan(0);
    const [a, b] = layBig(g, 10, 4, 'centre').xs;
    expect((a ?? 0) + (b ?? 0)).toBeCloseTo(0);
  });
  it('stands a unit off its number and on the same baseline', () => {
    const l = layBig([...big('7'), { ch: '/', w: 6, small: true }], 10, 4, 'left');
    expect(l.width).toBeCloseTo((10 + 6) * NUMBER.tracking + 4);
    expect(baselineDrop(40, 22)).toBeGreaterThan(0);
    expect(baselineDrop(40, 40)).toBe(0);
  });
  it('rolls a changed digit up into place and stops', () => {
    expect(rollPose(1, 40).dy).toBeGreaterThan(0);
    expect(rollPose(0, 40)).toEqual({ dy: 0, alpha: 1 });
    expect(rollStep(1, NUMBER.rollMs / 2)).toBeCloseTo(0.5);
    expect(rollStep(1, 1000)).toBe(0);
  });
});

describe('glass: the switch', () => {
  it('is on, and ?glassui=0 is its name', () => {
    expect(GLASS_UI_PARAM).toBe('glassui');
    expect(featureOn(GLASS_UI_PARAM, GLASS_UI_ON)).toBe(true);
  });
});
