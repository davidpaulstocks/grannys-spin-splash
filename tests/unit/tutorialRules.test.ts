import { describe, expect, it } from 'vitest';

import {
  arrowBaseAlpha,
  arrowIntensities,
  loopedFrame,
  tutorialFrame,
  tutorialLength,
  tutorialWants,
  tutLearned,
} from '../../src/scenes/concert/touch/tutorialRules';
import {
  TUT_ALPHA,
  TUT_BEATS_FULL,
  TUT_IDLE_MS,
  TUT_LOOP_GAP_MS,
  TUT_MAX_REPLAYS,
  TUT_NO_DRAG_MS,
} from '../../src/scenes/concert/touch/tutorial.data';

const base = {
  now: 0,
  openedAt: 0,
  touching: false,
  lastActivityAt: null,
  dragsDone: 0,
  pressed: false,
  replays: 0,
};

describe('tutorialWants', () => {
  it('plays at once for a player who has not touched', () => {
    expect(tutorialWants(base)).toBe('full');
  });
  it('never plays over a finger or once learned', () => {
    expect(tutorialWants({ ...base, touching: true })).toBeNull();
    const learned = { ...base, pressed: true, dragsDone: 2, lastActivityAt: 0, now: 99999 };
    expect(tutLearned(learned)).toBe(true);
    expect(tutorialWants(learned)).toBeNull();
  });
  it('needs a press and two drags to be learned', () => {
    expect(tutLearned({ pressed: true, dragsDone: 1 })).toBe(false);
    expect(tutLearned({ pressed: false, dragsDone: 3 })).toBe(false);
  });
  it('replays shorter after idle, or when nobody has dragged by six seconds', () => {
    const t = { ...base, lastActivityAt: 1000, pressed: true };
    const dragged = { ...t, dragsDone: 1 };
    expect(tutorialWants({ ...dragged, now: 1000 + TUT_IDLE_MS - 1 })).toBeNull();
    expect(tutorialWants({ ...dragged, now: 1000 + TUT_IDLE_MS })).toBe('short');
    expect(tutorialWants({ ...t, now: TUT_NO_DRAG_MS + 3000 })).toBe('short');
    expect(tutorialWants({ ...t, now: TUT_NO_DRAG_MS + 1000, dragsDone: 1 })).toBeNull();
  });
  it('stops replaying after the cap', () => {
    const t = { ...base, lastActivityAt: 0, now: 99999, replays: TUT_MAX_REPLAYS };
    expect(tutorialWants(t)).toBeNull();
  });
});

describe('tutorialFrame', () => {
  const b = TUT_BEATS_FULL;
  it('presses before the water flows, then lights up, left, down, right in turn', () => {
    expect(tutorialFrame(0, false).jet).toBe(false);
    expect(tutorialFrame(b.rest + b.press * 0.5, false).jet).toBe(true);
    const start = b.rest + b.press;
    const lit = [0, 1, 2, 3].map((i) => tutorialFrame(start + b.dir * (i + 0.5), false).lit);
    expect(lit).toEqual([0, 1, 2, 3]);
    const mid = tutorialFrame(start + b.dir * 0.5, false);
    expect(mid.offset.y).toBeCloseTo(-1);
    expect(tutorialFrame(start + b.dir * 1.5, false).offset.x).toBeCloseTo(-1);
  });
  it('after the four directions the crosshair travels onto the objective and rests on it with a ripple', () => {
    const start = b.rest + b.press + b.dir * 4;
    expect(tutorialFrame(start, false).reach).toBe(0);
    const mid = tutorialFrame(start + b.reach * 0.3, false);
    expect(mid.phase).toBe('reach');
    expect(mid.reach).toBeGreaterThan(0);
    expect(mid.reach).toBeLessThan(1);
    expect(mid.ripple).toBe(false);
    const rest = tutorialFrame(start + b.reach * 0.9, false);
    expect(rest.reach).toBe(1);
    expect(rest.ripple).toBe(true);
    expect(rest.jet).toBe(true);
  });
  it('lifts at the end: no water, arrows fade, then done', () => {
    const start = b.rest + b.press + b.dir * 4 + b.reach;
    const lift = tutorialFrame(start + 10, false);
    expect(lift.jet).toBe(false);
    expect(lift.arrows).toBeLessThan(1);
    expect(tutorialFrame(tutorialLength(false), false).done).toBe(true);
  });
  it('is shorter as a replay and loops with a gap', () => {
    expect(tutorialLength(true)).toBeLessThan(tutorialLength(false));
    const gap = loopedFrame(tutorialLength(false) + TUT_LOOP_GAP_MS / 2, false);
    expect(gap.handAlpha).toBe(0);
    expect(loopedFrame(tutorialLength(false) + TUT_LOOP_GAP_MS + b.rest + 100, false).phase).toBe(
      'press',
    );
  });
});

describe('arrowIntensities', () => {
  it('lights the arrow a drag goes toward, in proportion to speed', () => {
    expect(arrowIntensities(0, -0.8)).toEqual([1, 0, 0, 0]);
    expect(arrowIntensities(-0.4, 0)[1]).toBeCloseTo(0.5);
    expect(arrowIntensities(0, 0.8)[2]).toBe(1);
    expect(arrowIntensities(2, 0)[3]).toBe(1);
  });
  it('lights two for a diagonal and none for a still thumb', () => {
    const d = arrowIntensities(0.5, -0.5);
    expect(d[0]).toBeGreaterThan(0.5);
    expect(d[3]).toBeGreaterThan(0.5);
    expect(d[1]).toBe(0);
    expect(arrowIntensities(0.01, 0.01)).toEqual([0, 0, 0, 0]);
  });
});

describe('arrowBaseAlpha', () => {
  it('is strong before learning, subtle in the first minute, then gone', () => {
    expect(arrowBaseAlpha(false, 0, 60000, TUT_ALPHA)).toBe(TUT_ALPHA.unlearned);
    expect(arrowBaseAlpha(true, 1000, 60000, TUT_ALPHA)).toBe(TUT_ALPHA.learned);
    expect(arrowBaseAlpha(true, 61000, 60000, TUT_ALPHA)).toBe(TUT_ALPHA.later);
  });
});
