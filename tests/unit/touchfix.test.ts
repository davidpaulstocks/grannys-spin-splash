import { describe, expect, it } from 'vitest';
import { pullLength } from '../../src/scenes/carnival/touchfix/pullLength';
import { pullFrom } from '../../src/scenes/carnival/controls/slingRules';
import { tapSpot } from '../../src/scenes/carnival/touchfix/tapRules';
import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import {
  angleReference,
  fingerPad,
  fingerRadius,
  fingerSnap,
  logicalFor,
} from '../../src/scenes/carnival/touchfix/touchfixRules';
import { TOUCHFIX } from '../../src/scenes/carnival/touchfix/touchfix.data';
import { shapedAngle } from '../../src/scenes/carnival/controls/pullMap';

const PHONE = 414 / 720; // CSS px per logical px on an upright 414-wide phone

describe('touch fix rules', () => {
  it('widens a small creature to a finger on a phone and leaves a big screen alone', () => {
    expect(fingerRadius(41, PHONE)).toBeCloseTo(TOUCHFIX.minHitCssPx / PHONE, 5);
    expect(fingerRadius(41, PHONE)).toBeGreaterThan(41);
    expect(fingerRadius(41, 1)).toBe(41);
    expect(fingerRadius(90, PHONE)).toBe(90);
  });
  it('never makes the angle drag longer than the full pull', () => {
    expect(angleReference(100, PHONE)).toBe(100);
    expect(angleReference(492, PHONE)).toBeCloseTo(logicalFor(TOUCHFIX.angleFullCssPx, PHONE), 5);
    expect(angleReference(492, PHONE)).toBeLessThan(492);
  });
  it('lets a thumb reach the cone edge inside the glass', () => {
    const ref = angleReference(492, PHONE);
    const dx = ref; // a drag of the reference length is the widest turn
    expect(Math.abs(shapedAngle(-dx, ref, true) + Math.PI / 2)).toBeCloseTo(0.82, 2);
    expect(dx * PHONE).toBeLessThan(150); // CSS px of sideways travel
  });
  it('keeps a mouse-sized snap when the finger is small', () => {
    const s = fingerSnap({ core: 8, release: 34, wmax: 1 }, 1);
    expect(s.core).toBe(16);
    expect(s.release).toBe(52);
    expect(fingerPad(40, 1)).toBe(40);
    expect(fingerPad(40, PHONE)).toBeGreaterThan(40);
  });
});


const entry = (x: number, y: number, r = 41): AimEntry => ({ id: 1, t: { x, y, r, body: r, boss: false, prize: false } as AimEntry['t'] });

describe('pull length', () => {
  it('is the plain length with no side weight (a mouse is unchanged)', () => {
    expect(pullLength(30, -40, {})).toBe(50);
  });
  it('counts only the pull down and a share of the sideways drag for a finger', () => {
    expect(pullLength(100, -40, { sideWeight: 0.3 })).toBeCloseTo(Math.hypot(30, 40), 5);
    expect(pullLength(0, 40, { sideWeight: 0.3 })).toBe(0); // dragging up is no pull
  });
  it('lets a wide shot be a short pull', () => {
    const lim = { minPx: 20, fullPx: 492, angleFullPx: 217, sideWeight: 0.3 };
    const plain = { minPx: 20, fullPx: 492 };
    const wide = pullFrom({ x: 0, y: 0 }, { x: 200, y: 20 }, false, lim); // 200 left... drag right, 20 down
    const was = pullFrom({ x: 0, y: 0 }, { x: 200, y: 20 }, false, plain);
    expect(wide.power).toBeLessThan(was.power / 2);
    expect(wide.active).toBe(true);
    expect(Math.abs(wide.angle + Math.PI / 2)).toBeGreaterThan(Math.abs(was.angle + Math.PI / 2));
  });
});

describe('tap spot', () => {
  it('is lifted off the thumb and drawn onto a creature within a finger', () => {
    expect(tapSpot({ x: 100, y: 500 }, [], PHONE).y).toBeLessThan(500);
    const e = entry(300, 300);
    expect(tapSpot({ x: 310, y: 330 }, [e], PHONE)).toEqual({ x: 300, y: 300 });
    const far = tapSpot({ x: 700, y: 700 }, [e], PHONE);
    expect(far.x).toBe(700);
  });
});
