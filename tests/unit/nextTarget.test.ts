import { describe, expect, it } from 'vitest';

import { NextTarget } from '../../src/scenes/carnival/purse/NextTarget';
import { NEXT } from '../../src/scenes/carnival/purse/purse.data';
import { pourShare, shapeIn, tagDrop } from '../../src/scenes/carnival/purse/nextTargetRules';

describe('the next target: the curves', () => {
  it('pops the next shape in with a little overshoot, from nothing', () => {
    expect(shapeIn(-1)).toBe(0);
    expect(shapeIn(0)).toBeCloseTo(0);
    expect(Math.max(...[100, 150, 200, 230].map(shapeIn))).toBeGreaterThan(1);
    expect(shapeIn(NEXT.popMs)).toBeCloseTo(1);
  });

  it('pours the leftover in over 300 ms, never jumping', () => {
    expect(pourShare(-5)).toBe(0);
    expect(pourShare(0)).toBe(0);
    const a = pourShare(50);
    const b = pourShare(150);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(b).toBeLessThan(1);
    expect(pourShare(NEXT.pourMs)).toBe(1);
  });

  it('drops the tag onto the ring and swings it once', () => {
    expect(tagDrop(-1).on).toBe(false);
    expect(tagDrop(0).dy).toBeCloseTo(-NEXT.tagDropPx);
    expect(tagDrop(NEXT.tagMs * 0.5).dy).toBe(0);
    expect(Math.abs(tagDrop(NEXT.tagMs * 0.25).rot)).toBeGreaterThan(0);
    expect(tagDrop(NEXT.tagMs)).toEqual({ on: true, dy: 0, rot: 0 });
  });

  it('is all done inside 600 ms of the catch', () => {
    expect(NEXT.atMs + Math.max(NEXT.popMs, NEXT.pourMs, NEXT.tagMs)).toBeLessThanOrEqual(620);
    expect(NEXT.atMs + NEXT.pourMs).toBeLessThanOrEqual(600);
  });
});

describe('the next target: when it comes', () => {
  it('keeps the ring empty and the bar drained until the catch, then makes its entrance', () => {
    const n = new NextTarget();
    expect(n.shape(0)).toBe(1);
    expect(n.pour(0)).toBe(1);
    n.bought(1000);
    n.step(1100, true);
    expect(n.shape(1100)).toBe(0);
    expect(n.pour(1100)).toBe(0);
    expect(n.tag(1100).on).toBe(false);
    // The show ends at 2400 (the catch): nothing for `atMs`, then the entrance.
    n.step(2400, false);
    expect(n.shape(2400 + NEXT.atMs - 10)).toBe(0);
    expect(n.pour(2400 + NEXT.atMs + 150)).toBeGreaterThan(0);
    expect(n.tag(2400 + NEXT.atMs + 10).on).toBe(true);
    // And then it is over: everything as normal.
    expect(n.active(2400 + NEXT.atMs + 1000)).toBe(false);
    expect(n.shape(5000)).toBe(1);
    expect(n.pour(5000)).toBe(1);
  });

  it('does not take the show not having started yet as the catch', () => {
    const n = new NextTarget();
    n.bought(1000);
    n.step(1050, false);
    expect(n.shape(1050 + NEXT.atMs + 100)).toBe(0);
  });

  it('comes anyway if the show never seems to end', () => {
    const n = new NextTarget();
    n.bought(0);
    n.step(NEXT.maxWaitMs + 1, true);
    expect(n.pour(NEXT.maxWaitMs + 1 + NEXT.atMs + NEXT.pourMs)).toBe(1);
  });
});
