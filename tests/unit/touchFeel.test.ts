import { describe, expect, it } from 'vitest';

import {
  GRAB_GAIN_FAST,
  GRAB_GAIN_SLOW,
  GRAB_SPEED_FAST,
  GRAB_SPEED_SLOW,
} from '../../src/scenes/concert/touch/touch.data';
import {
  assistGoal,
  gainForSpeed,
  springStep,
  travelDirection,
} from '../../src/scenes/concert/touch/touchFeel';

describe('gainForSpeed', () => {
  it('is precise when slow, far-reaching when fast, and rises between', () => {
    expect(gainForSpeed(0)).toBe(GRAB_GAIN_SLOW);
    expect(gainForSpeed(GRAB_SPEED_SLOW)).toBe(GRAB_GAIN_SLOW);
    expect(gainForSpeed(GRAB_SPEED_FAST * 3)).toBe(GRAB_GAIN_FAST);
    const mid = gainForSpeed((GRAB_SPEED_SLOW + GRAB_SPEED_FAST) / 2);
    expect(mid).toBeGreaterThan(GRAB_GAIN_SLOW);
    expect(mid).toBeLessThan(GRAB_GAIN_FAST);
  });
  it('is about 1.8 at an ordinary drag', () => {
    expect(gainForSpeed(0.6)).toBeGreaterThan(1.6);
    expect(gainForSpeed(0.6)).toBeLessThan(2.0);
  });
});

describe('springStep', () => {
  it('settles on the goal within about 100 ms without overshoot', () => {
    let s = { pos: 0, vel: 0 };
    let max = 0;
    for (let i = 0; i < 6; i++) {
      s = springStep(s, 100, 16);
      max = Math.max(max, s.pos);
    }
    expect(max).toBeLessThanOrEqual(100.0001);
    expect(s.pos).toBeGreaterThan(95);
  });
  it('is stable on a long frame and stays put on its goal', () => {
    const s = springStep({ pos: 0, vel: 0 }, 100, 5000);
    expect(Number.isFinite(s.pos)).toBe(true);
    expect(s.pos).toBeLessThanOrEqual(100);
    expect(springStep({ pos: 40, vel: 0 }, 40, 16).pos).toBeCloseTo(40);
  });
});

describe('travelDirection', () => {
  it('is a unit vector, or null when still or slow', () => {
    expect(travelDirection({ x: 3, y: 4 }, 1)).toEqual({ x: 0.6, y: 0.8 });
    expect(travelDirection({ x: 0, y: 0 }, 1)).toBeNull();
    expect(travelDirection({ x: 5, y: 0 }, 0.01)).toBeNull();
  });
});

describe('assistGoal', () => {
  const discs = [
    { id: 1, x: 300, y: 100, r: 30 },
    { id: 2, x: 100, y: 100, r: 30 },
  ];
  it('pulls toward the instrument ahead when the thumb is slow', () => {
    const r = assistGoal({ x: 200, y: 100 }, { x: 1, y: 0 }, 0.1, discs, null, 0);
    expect(r.lock?.id).toBe(1);
    expect(r.goal.x).toBeGreaterThan(200);
    expect(r.goal.x).toBeLessThan(300);
  });
  it('does not pull a fast flick', () => {
    const r = assistGoal({ x: 200, y: 100 }, { x: 1, y: 0 }, 5, discs, null, 0);
    expect(r.goal).toEqual({ x: 200, y: 100 });
  });
  it('ignores instruments behind and out of reach', () => {
    const r = assistGoal({ x: 600, y: 600 }, { x: 1, y: 0 }, 0.1, discs, null, 0);
    expect(r.lock).toBeNull();
  });
  it('holds the chosen instrument for a moment while the thumb still heads for it', () => {
    const first = assistGoal({ x: 200, y: 100 }, { x: 1, y: 0 }, 0.1, discs, null, 0);
    const kept = assistGoal({ x: 205, y: 100 }, { x: 1, y: 0 }, 0.1, discs, first.lock, 100);
    expect(kept.lock?.id).toBe(1);
  });
  it('lets go of it when the thumb turns away', () => {
    const first = assistGoal({ x: 200, y: 100 }, { x: 1, y: 0 }, 0.1, discs, null, 0);
    const turned = assistGoal({ x: 200, y: 100 }, { x: -1, y: 0 }, 0.1, discs, first.lock, 100);
    expect(turned.lock?.id).toBe(2);
  });
});
