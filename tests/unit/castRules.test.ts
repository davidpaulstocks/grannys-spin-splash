import { describe, expect, it } from 'vitest';

import { BACK_POP, SOAK_S } from '../../src/scenes/restore/restore.data';
import { SIZE_PATTERN } from '../../src/scenes/restore/cast/cast.data';
import {
  alphasFor,
  pickCandidate,
  popScaleAt,
  soakAfter,
  speedForSoak,
} from '../../src/scenes/restore/cast/castRules';
import { castSizeFor } from '../../src/scenes/restore/cast/castLayout';
import { placeSoakScale } from '../../src/scenes/restore/restoreRules';

describe('how much a landing soaks', () => {
  it('takes SOAK_S seconds at the Garden with power 1', () => {
    expect(soakAfter(0, SOAK_S.medium, 'medium', 0).soak).toBeCloseTo(1, 6);
    expect(soakAfter(0, SOAK_S.small / 2, 'small', 0).soak).toBeCloseTo(0.5, 6);
  });

  it('asks more water later in the journey and for larger musicians', () => {
    const a = soakAfter(0, 1, 'medium', 0).gained;
    const b = soakAfter(0, 1, 'medium', 10).gained;
    expect(b).toBeCloseTo(a / placeSoakScale(10), 6);
    expect(b).toBeLessThan(a);
    expect(soakAfter(0, 1, 'large', 0).gained).toBeLessThan(soakAfter(0, 1, 'small', 0).gained);
  });

  it('never falls, never passes 1, and ignores no or negative water', () => {
    let soak = 0;
    for (let i = 0; i < 40; i++) {
      const next = soakAfter(soak, 0.4, 'medium', 3);
      expect(next.soak).toBeGreaterThanOrEqual(soak);
      expect(next.soak).toBeLessThanOrEqual(1);
      soak = next.soak;
    }
    expect(soak).toBe(1);
    expect(soakAfter(0.5, 0, 'medium', 0)).toEqual({ soak: 0.5, gained: 0 });
    expect(soakAfter(0.5, -3, 'medium', 0).gained).toBe(0);
    expect(soakAfter(1, 5, 'medium', 0).gained).toBe(0);
    expect(soakAfter(0, Number.POSITIVE_INFINITY, 'large', 5).soak).toBe(1);
  });

  it('reaches 1 exactly once however the water arrives', () => {
    let soak = 0;
    let reached = 0;
    for (let i = 0; i < 100; i++) {
      const before = soak;
      soak = soakAfter(soak, 0.37, 'small', 2).soak;
      if (before < 1 && soak >= 1) reached++;
    }
    expect(reached).toBe(1);
  });
});

describe('what a musician looks like at a soak', () => {
  it('turns as fast as it has been soaked', () => {
    expect(speedForSoak(0)).toBe(0);
    expect(speedForSoak(1)).toBe(100);
    expect(speedForSoak(0.5)).toBe(50);
    expect(speedForSoak(2)).toBe(100);
  });

  it('cross-fades the colour in as the sketch fades out, and shows nothing before it appears', () => {
    expect(alphasFor(0, 1)).toEqual({ spinner: 0, look: 1 });
    expect(alphasFor(1, 1)).toEqual({ spinner: 1, look: 0 });
    expect(alphasFor(0.5, 0)).toEqual({ spinner: 0, look: 0 });
    let last = -1;
    for (let s = 0; s <= 1; s += 0.05) {
      const a = alphasFor(s, 1);
      expect(a.spinner).toBeGreaterThanOrEqual(last);
      expect(a.spinner + a.look).toBeCloseTo(1, 6);
      last = a.spinner;
    }
  });
});

describe('the return pop', () => {
  it('squashes, pops to the contract scale, then settles at 1', () => {
    expect(popScaleAt(-5)).toBe(1);
    expect(popScaleAt(0)).toBe(1);
    expect(popScaleAt(BACK_POP.squashMs)).toBeLessThan(1);
    const peak = Math.max(
      ...Array.from({ length: 200 }, (_, i) =>
        popScaleAt((i * (BACK_POP.squashMs + BACK_POP.settleMs)) / 200),
      ),
    );
    expect(peak).toBeCloseTo(BACK_POP.pop, 1);
    expect(popScaleAt(BACK_POP.squashMs + BACK_POP.settleMs)).toBe(1);
    expect(popScaleAt(10_000)).toBe(1);
  });
});

describe('which musician a landing is on', () => {
  const seats = [
    { x: 100, y: 100, r: 40 },
    { x: 200, y: 100, r: 40 },
  ];
  it('is the nearest in radii within reach, else none', () => {
    expect(pickCandidate(seats, 105, 100, 1.15)).toBe(0);
    expect(pickCandidate(seats, 180, 100, 1.15)).toBe(1);
    expect(pickCandidate(seats, 150, 100, 1.15)).toBe(-1);
    expect(pickCandidate([], 0, 0, 1.15)).toBe(-1);
  });
  it('reaches a little past the edge', () => {
    expect(pickCandidate(seats, 100 + 40 * 1.1, 100, 1.15)).toBe(0);
    expect(pickCandidate(seats, 100 + 40 * 1.2, 100, 1.15)).toBe(-1);
  });
});

describe('the three sizes', () => {
  it('start with a small seat, so the first musician comes back quickly, and use all three', () => {
    expect(castSizeFor(0)).toBe('small');
    expect(new Set(SIZE_PATTERN)).toEqual(new Set(['small', 'medium', 'large']));
    expect(castSizeFor(SIZE_PATTERN.length)).toBe(castSizeFor(0));
  });
});
