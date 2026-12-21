import { describe, expect, it } from 'vitest';

import {
  cropFromEdge,
  gustOver,
  openingDue,
  hurrySkip,
  skipAt,
  sweepProgress,
  sweepX,
} from '../../src/scenes/restore/opening/openingRules';
import {
  GUST_SKIP_MS,
  GUST_SWEEP_MS,
  OPENING_POSTER_MS,
} from '../../src/scenes/restore/restore.data';

describe('openingDue', () => {
  it('plays only on a first-ever launch in the first place', () => {
    expect(openingDue('gust', true, 0)).toBe(true);
    expect(openingDue('gust', false, 0)).toBe(false);
    expect(openingDue('gust', true, 1)).toBe(false);
    expect(openingDue('faded', true, 0)).toBe(false);
  });
});

describe('sweepProgress', () => {
  it('holds the poster, then sweeps, and is over inside 2.2 s with no input', () => {
    expect(sweepProgress(0, null)).toBe(0);
    expect(sweepProgress(OPENING_POSTER_MS, null)).toBe(0);
    expect(sweepProgress(OPENING_POSTER_MS + GUST_SWEEP_MS / 2, null)).toBeCloseTo(0.5);
    expect(gustOver(sweepProgress(OPENING_POSTER_MS + GUST_SWEEP_MS, null))).toBe(true);
    expect(OPENING_POSTER_MS + GUST_SWEEP_MS).toBeLessThan(2200);
  });

  it('finishes within GUST_SKIP_MS of an input, from where it was', () => {
    const at = OPENING_POSTER_MS + 300;
    const skip = skipAt(at, null);
    expect(skip.from).toBeCloseTo(0.2);
    expect(sweepProgress(at, skip)).toBeCloseTo(0.2);
    expect(sweepProgress(at + GUST_SKIP_MS / 2, skip)).toBeGreaterThan(0.2);
    expect(gustOver(sweepProgress(at + GUST_SKIP_MS, skip))).toBe(true);
  });

  it('an input during the poster finishes from nothing; a second input changes nothing', () => {
    const skip = skipAt(100, null);
    expect(skip.from).toBe(0);
    expect(skipAt(150, skip)).toBe(skip);
    expect(gustOver(sweepProgress(100 + GUST_SKIP_MS, skip))).toBe(true);
  });
});

describe('sweepX and cropFromEdge', () => {
  it('runs from before the left edge to past the right', () => {
    expect(sweepX(0, 0, 1000, 100)).toBe(-100);
    expect(sweepX(1, 0, 1000, 100)).toBe(1100);
    expect(sweepX(0.5, 0, 1000, 100)).toBe(500);
  });

  it('crops the coloured copy to what is right of the edge', () => {
    expect(cropFromEdge(500, 0, 2, 1000, 400)).toEqual({ x: 250, width: 750, height: 400 });
    expect(cropFromEdge(-50, 0, 2, 1000, 400).x).toBe(0);
    expect(cropFromEdge(5000, 0, 2, 1000, 400).width).toBe(0);
  });

  it('hurries a finish when water lands ahead of the edge, and keeps a quicker one', () => {
    const slow = skipAt(1000, null);
    const fast = hurrySkip(1050, slow);
    expect(fast.ms).toBeLessThan(200);
    expect(sweepProgress(1050, fast)).toBeCloseTo(sweepProgress(1050, slow));
    expect(sweepProgress(1050 + 90, fast)).toBe(1);
    expect(hurrySkip(1060, fast)).toBe(fast);
  });
});
