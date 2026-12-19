import { describe, expect, it } from 'vitest';

import {
  DIP_GARDEN,
  DIP_LATER,
  depthFor,
  dipAtStrength,
  dipFor,
  movingFor,
  rowScale,
} from '../../src/scenes/show/skill/skillRules';

describe('skill by place', () => {
  it('the Garden has a taste, later places more', () => {
    expect(dipFor(0)).toBe(DIP_GARDEN);
    expect(dipFor(8)).toBe(DIP_LATER);
    expect(dipFor(12, true)).toBe(DIP_LATER);
    expect(DIP_GARDEN).toBeLessThan(DIP_LATER / 2);
    expect(depthFor(0)).toBeLessThan(depthFor(1));
  });

  it('places 2 to 8 do not droop for a finger and droop less for a mouse', () => {
    for (let place = 1; place <= 7; place++) {
      expect(dipFor(place, true)).toBe(0);
      expect(dipFor(place)).toBeLessThan(DIP_LATER);
      expect(dipFor(place)).toBeGreaterThan(DIP_GARDEN);
    }
    expect(dipFor(0, true)).toBe(DIP_GARDEN);
  });

  it('pressure flattens the dip but never reverses it', () => {
    expect(dipAtStrength(0.1, 1)).toBe(0.1);
    expect(dipAtStrength(0.1, 2.2)).toBeLessThan(0.1);
    expect(dipAtStrength(0.1, 0.5)).toBe(0.1);
  });

  it('far rows are smaller, near rows full size', () => {
    expect(rowScale(0, 3, 0.25)).toBeCloseTo(0.75);
    expect(rowScale(2, 3, 0.25)).toBe(1);
    expect(rowScale(0, 1, 0.25)).toBe(1);
  });

  it('moving targets: the Garden only in its last act, none before the Toy Shop, a share after', () => {
    expect(movingFor(0, 0, 4).n).toBe(0);
    expect(movingFor(0, 2, 8).n).toBe(2);
    expect(movingFor(1, 2, 16).n).toBe(0);
    expect(movingFor(3, 0, 16).n).toBe(0);
    expect(movingFor(3, 2, 16).n).toBe(4);
  });
});

describe('aim assist by place', () => {
  it('is whole in the Garden, shrinks by place and never drops under half', async () => {
    const { assistFor } = await import('../../src/scenes/show/skill/skillRules');
    expect(assistFor(0)).toBe(1);
    expect(assistFor(5)).toBeLessThan(assistFor(1));
    expect(assistFor(24)).toBe(0.5);
  });
});
