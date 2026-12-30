import { afterEach, describe, expect, it } from 'vitest';

import { MOUSEFIX } from '../../src/scenes/carnival/mousefix/mousefix.data';
import {
  aimedFollow,
  edgeCatch,
  forceMouseFix,
  frameLift,
  mouseFixing,
  ringLimits,
} from '../../src/scenes/carnival/mousefix/mousefixRules';
import { mouseHomeNow } from '../../src/scenes/carnival/mousefix/homeNow';
import { TOUCHFIX } from '../../src/scenes/carnival/touchfix/touchfix.data';
import { homing } from '../../src/scenes/carnival/touchfix/homing';
import { forceFinger } from '../../src/scenes/carnival/touchfix/touchState';
import { forceTouchFix } from '../../src/scenes/carnival/touchfix/touchfixRules';

afterEach(() => {
  forceMouseFix(null);
  forceFinger(null);
  forceTouchFix(null);
});

const stay = (h: { x: number; y: number }) => h;
const dot = (id: number, x: number, y: number, r = 20) => ({ id, x, y, r });

describe('the mouse fix gate', () => {
  it('applies to a mouse only, and the switch turns it off', () => {
    forceFinger(false);
    forceMouseFix(true);
    expect(mouseFixing()).toBe(true);
    forceFinger(true);
    expect(mouseFixing()).toBe(false);
    forceFinger(false);
    forceMouseFix(false);
    expect(mouseFixing()).toBe(false);
  });
  it('turns a chase half as hard as the finger', () => {
    expect(MOUSEFIX.homingTurnMul).toBe(TOUCHFIX.homingTurnMul / 2);
    expect(MOUSEFIX.homingStretchMul).toBe(TOUCHFIX.homingStretchMul / 2);
  });
  it("leaves homing() plain outside a mouse bomb's steer, and a finger's as it was", () => {
    forceFinger(false);
    expect(homing()).toEqual({ turn: 1, stretch: 1 });
    mouseHomeNow.value = { turn: 1.5, stretch: 1.2 };
    expect(homing().turn).toBe(1.5);
    mouseHomeNow.value = null;
    forceTouchFix(true);
    forceFinger(true);
    expect(homing().turn).toBe(TOUCHFIX.homingTurnMul);
  });
});

describe('a bomb aimed near a creature follows it', () => {
  const things = [dot(1, 300, 300), dot(2, 420, 300)];
  it('takes the creature within 30 px of its body', () => {
    expect(aimedFollow({ x: 300 + 20 + 29, y: 300 }, 1, things, stay)).toBe(1);
    expect(aimedFollow({ x: 300 + 20 + 31, y: 300 }, 1, things, stay)).toBeNull();
  });
  it('takes the nearer of two, and looks ahead for a mover', () => {
    expect(aimedFollow({ x: 400, y: 300 }, 1, things, stay)).toBe(2);
    const lead = (h: { x: number; y: number }, s: number) => ({ x: h.x + 100 * s, y: h.y });
    expect(aimedFollow({ x: 400, y: 300 }, 1, [dot(3, 300, 300)], lead)).toBe(3);
  });
});

describe('a bomb that lands at an edge counts', () => {
  const things = [dot(1, 300, 300), dot(2, 500, 300)];
  it('catches within 12 px of the edge and not beyond', () => {
    expect(edgeCatch({ x: 300 + 20 + 12, y: 300 }, things, null)).toBe(1);
    expect(edgeCatch({ x: 300 + 20 + 13, y: 300 }, things, null)).toBeNull();
  });
  it('is twice as generous to the creature it chased', () => {
    expect(edgeCatch({ x: 300 + 20 + 24, y: 300 }, things, 1)).toBe(1);
    expect(edgeCatch({ x: 300 + 20 + 24, y: 300 }, things, 2)).toBeNull();
  });
});

describe('the bare cursor', () => {
  const usual = { strong: 2, faint: 2 };
  it('wears one ring and no others while nothing is pressed', () => {
    expect(ringLimits(usual, true, false)).toEqual({ strong: 1, faint: 0 });
  });
  it('is as usual for a finger, or while a press is in progress', () => {
    expect(ringLimits(usual, false, false)).toEqual(usual);
    expect(ringLimits(usual, true, true)).toEqual(usual);
  });
});

describe('the launcher frame', () => {
  it('lifts a wide view and leaves an upright or ultra-wide one', () => {
    expect(frameLift(1280, 720, false)).toBeGreaterThan(0);
    expect(frameLift(836, 470, false)).toBeGreaterThan(0);
    expect(frameLift(720, 1280, true)).toBe(0);
    expect(frameLift(2000, 720, false)).toBe(0);
  });
});
