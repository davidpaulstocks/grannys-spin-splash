import { describe, expect, it } from 'vitest';

import {
  aim2On,
  arcDots,
  columnOf,
  pickHighlights,
  ringHalves,
  smooth,
} from '../../src/scenes/carnival/aimread2/aim2Rules';
import { AIM2 } from '../../src/scenes/carnival/aimread2/aimread2.data';

describe('joined aim marker', () => {
  it('switch: data flag and ?aimread2=0 in a test build', () => {
    expect(aim2On('', true, true)).toBe(true);
    expect(aim2On('?aimread2=0', true, true)).toBe(false);
    expect(aim2On('?aimread2=0', false, true)).toBe(true);
    expect(aim2On('', true, false)).toBe(false);
  });

  it('smooth ramps 0 to 1', () => {
    expect(smooth(0, 10, 20)).toBe(0);
    expect(smooth(30, 10, 20)).toBe(1);
    expect(smooth(15, 10, 20)).toBeCloseTo(0.5);
  });

  it('rings: lawn ring is wider than the top ring; both smaller far away; top ring never under its floor near', () => {
    const near = ringHalves(10, 0);
    const far = ringHalves(10, 1);
    expect(near.lawn).toBeGreaterThan(near.top);
    expect(far.top).toBeLessThan(near.top);
    expect(near.top).toBeGreaterThanOrEqual(AIM2.topMinPx - 0.001);
    expect(ringHalves(400, 0).top).toBeGreaterThan(near.top);
  });

  it('column: its length is the height, and it fades out near the ground', () => {
    const high = columnOf({ x: 300, y: 100 }, 500, 60);
    expect(high.length).toBe(400);
    expect(high.footY).toBe(500);
    expect(high.topY).toBe(100);
    expect(high.column).toBe(1);
    expect(high.top).toBe(1);
    expect(high.width).toBeCloseTo(120 * AIM2.columnWidthShare);
    const low = columnOf({ x: 300, y: 495 }, 500, 60);
    expect(low.column).toBe(0);
    expect(low.top).toBe(0);
    const mid = columnOf({ x: 300, y: 450 }, 500, 60);
    expect(mid.column).toBeGreaterThan(0);
    expect(mid.column).toBeLessThan(1);
    // Below the ground (aim under the lawn row): no negative length.
    expect(columnOf({ x: 0, y: 600 }, 500, 60).length).toBe(0);
    // Taller is never shorter.
    expect(columnOf({ x: 0, y: 50 }, 500, 60).length).toBeGreaterThan(high.length);
  });

  it('arc dots: spaced along the path, shrink with distance, stop short of the ring, never over the cap', () => {
    const line = [
      { x: 0, y: 800 },
      { x: 0, y: 200 },
    ];
    const dots = arcDots(line, 30, 0, 100, 70, 40);
    expect(dots.length).toBeGreaterThan(10);
    for (let i = 1; i < dots.length; i++) {
      expect(dots[i]?.y ?? NaN).toBeLessThan(dots[i - 1]?.y ?? NaN);
      expect(dots[i]?.r ?? NaN).toBeLessThanOrEqual(dots[i - 1]?.r ?? NaN);
    }
    expect(dots[0]?.y ?? NaN).toBeLessThanOrEqual(800 - 70);
    expect(dots[dots.length - 1]?.y ?? NaN).toBeGreaterThanOrEqual(200 + 40);
    expect(dots[0]?.r ?? NaN).toBeLessThanOrEqual(AIM2.dotMaxR);
    expect(dots[dots.length - 1]?.r ?? NaN).toBeGreaterThanOrEqual(AIM2.dotMinR);
    expect(arcDots(line, 30, 0, 5, 70, 40)).toHaveLength(5);
  });

  it('arc dots follow a bent path and the march slides them', () => {
    const bent = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ];
    const a = arcDots(bent, 20, 0, 50, 10, 10);
    const b = arcDots(bent, 20, 7, 50, 10, 10);
    expect(a.some((d) => d.x === 100 && d.y > 0)).toBe(true);
    expect(a[0]?.x).not.toBe(b[0]?.x);
    // A path shorter than the clear zones has no dots.
    expect(
      arcDots(
        [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
        ],
        20,
        0,
        10,
        70,
        40,
      ),
    ).toEqual([]);
    expect(arcDots([], 20, 0, 10, 0, 0)).toEqual([]);
  });

  it('highlights: aimed ones are strong, the nearest others calmly faint, none repeated', () => {
    const aimed = [{ x: 100, y: 100, half: 40 }];
    const crowd = [
      { x: 102, y: 98, half: 40 }, // the aimed one itself
      { x: 200, y: 100, half: 40 },
      { x: 150, y: 150, half: 40 },
      { x: 400, y: 100, half: 40 },
      { x: 1200, y: 1200, half: 40 }, // far away
    ];
    const r = pickHighlights({ x: 100, y: 100 }, aimed, crowd);
    expect(r.strong).toEqual(aimed);
    expect(r.faint).toHaveLength(AIM2.faintMax);
    expect(r.faint[0]).toEqual({ x: 150, y: 150, half: 40 });
    expect(r.faint[1]).toEqual({ x: 200, y: 100, half: 40 });
    expect(r.faint.some((f) => f.x === 102)).toBe(false);
    expect(r.faint.some((f) => f.x === 1200)).toBe(false);
    // Nothing aimed: nothing strong, still a calm few.
    const none = pickHighlights({ x: 0, y: 0 }, [], crowd);
    expect(none.strong).toHaveLength(0);
    expect(none.faint.length).toBeLessThanOrEqual(AIM2.faintMax);
    // Never more strong than the cap.
    const many = [
      aimed[0] as { x: number; y: number; half: number },
      { x: 5, y: 5, half: 9 },
      { x: 900, y: 9, half: 9 },
    ];
    expect(pickHighlights({ x: 0, y: 0 }, many, []).strong).toHaveLength(AIM2.strongMax);
  });
});
