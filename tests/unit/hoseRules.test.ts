import { describe, expect, it } from 'vitest';

import {
  IDLE_FLOW,
  dueVolleys,
  insideFloor,
  landingCounts,
  liftedAim,
  nextFlow,
  panFor,
  secondsPerShot,
  splashAllowed,
  type FlowInput,
} from '../../src/scenes/restore/hose/hoseRules';

const LINGER = 250;
const GRACE = 40;
const base: FlowInput = {
  touch: false,
  down: false,
  hasAimed: false,
  paused: false,
  leaving: false,
};

describe('nextFlow', () => {
  it('a mouse sprays from its first movement and stops when it leaves', () => {
    expect(nextFlow(IDLE_FLOW, base, 0, LINGER).flowing).toBe(false);
    const on = nextFlow(IDLE_FLOW, { ...base, hasAimed: true }, 10, LINGER);
    expect(on.flowing).toBe(true);
    expect(nextFlow(on, base, 20, LINGER).flowing).toBe(false);
  });
  it('a finger sprays only while down, then lingers', () => {
    const touch = { ...base, touch: true, hasAimed: true };
    expect(nextFlow(IDLE_FLOW, touch, 0, LINGER).flowing).toBe(false);
    const down = nextFlow(IDLE_FLOW, { ...touch, down: true }, 100, LINGER);
    expect(down.flowing).toBe(true);
    expect(nextFlow(down, touch, 100 + LINGER - 1, LINGER).flowing).toBe(true);
    expect(nextFlow(down, touch, 100 + LINGER, LINGER).flowing).toBe(false);
  });
  it('a pause or a leaving scene stops water and forgets the linger', () => {
    const down = nextFlow(
      IDLE_FLOW,
      { ...base, touch: true, hasAimed: true, down: true },
      0,
      LINGER,
    );
    expect(nextFlow(down, { ...base, touch: true, hasAimed: true, paused: true }, 10, LINGER)).toBe(
      IDLE_FLOW,
    );
    expect(nextFlow(down, { ...base, hasAimed: true, leaving: true }, 10, LINGER)).toBe(IDLE_FLOW);
  });
});

describe('landingCounts', () => {
  it('counts while flowing and only a short grace after', () => {
    const on = nextFlow(IDLE_FLOW, { ...base, hasAimed: true }, 1000, LINGER);
    expect(landingCounts(on, 1000, GRACE)).toBe(true);
    const off = nextFlow(on, base, 1016, LINGER);
    expect(landingCounts(off, 1000 + GRACE, GRACE)).toBe(true);
    expect(landingCounts(off, 1000 + GRACE + 1, GRACE)).toBe(false);
  });
  it('a finger leaves no landing 300 ms after the lift', () => {
    const touch = { ...base, touch: true, hasAimed: true };
    let s = nextFlow(IDLE_FLOW, { ...touch, down: true }, 0, LINGER);
    for (let t = 16; t <= 400; t += 16) s = nextFlow(s, touch, t, LINGER);
    expect(landingCounts(s, 300, GRACE)).toBe(false);
    expect(landingCounts(s, 400, GRACE)).toBe(false);
  });
});

describe('splash rate', () => {
  it('needs the gap', () => {
    expect(splashAllowed(1000, 800, 250)).toBe(false);
    expect(splashAllowed(1050, 800, 250)).toBe(true);
  });
});

describe('insideFloor', () => {
  it('is inside only within the radius', () => {
    const floor = { x: 100, y: 100, r: 50 };
    expect(insideFloor({ x: 120, y: 110 }, floor)).toBe(true);
    expect(insideFloor({ x: 200, y: 100 }, floor)).toBe(false);
    expect(insideFloor({ x: 0, y: 0 }, null)).toBe(false);
  });
});

describe('dueVolleys', () => {
  it('fires one per interval and never a backlog', () => {
    expect(dueVolleys(100, 90, 30, 3)).toEqual({ count: 0, nextAt: 100 });
    expect(dueVolleys(100, 100, 30, 3)).toEqual({ count: 1, nextAt: 130 });
    expect(dueVolleys(100, 165, 30, 3)).toEqual({ count: 3, nextAt: 190 });
    expect(dueVolleys(100, 5000, 30, 3)).toEqual({ count: 3, nextAt: 5030 });
  });
});

describe('liftedAim', () => {
  it('lifts a far shot more than a near one and keeps x', () => {
    const o = { x: 0, y: 800 };
    const near = liftedAim(o, { x: 100, y: 700 }, 1000, 400);
    const far = liftedAim(o, { x: 100, y: 100 }, 1000, 400);
    expect(near.x).toBe(100);
    expect(700 - near.y).toBeLessThan(100 - far.y);
    expect(far.y).toBeLessThan(100);
  });
});

describe('secondsPerShot and panFor', () => {
  it('shares a second of water between barrels', () => {
    expect(secondsPerShot(100, 2)).toBeCloseTo(0.05);
    expect(secondsPerShot(100, 0)).toBeCloseTo(0.1);
  });
  it('clamps the pan', () => {
    expect(panFor(0, 640, 1280)).toBe(-1);
    expect(panFor(640, 640, 1280)).toBe(0);
    expect(panFor(5000, 640, 1280)).toBe(1);
  });
});
