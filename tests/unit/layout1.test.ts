import { describe, expect, it } from 'vitest';

import {
  finalScale,
  HOME_H,
  LIT_SCALE,
  finalBottom,
  finalSpot,
  focusEase,
  homeSpot,
  locksLeft,
  pipStates,
  stepFocus,
  type CageFrame,
} from '../../src/scenes/carnival/cageLayout';
import { FREED, nextPlaceId, tallyAt } from '../../src/scenes/carnival/freed/freedRules';
import {
  TEACH,
  fingerAt,
  shouldTeach,
  teachFrame,
  teachGeometry,
} from '../../src/scenes/carnival/controls/slingTeachRules';

const land: CageFrame = { left: 0, centreX: 640, top: 70, bottom: 570, portrait: false };
const port: CageFrame = { left: 0, centreX: 360, top: 70, bottom: 1130, portrait: true };

describe('cage layout', () => {
  it('keeps the waiting cage in the top-left corner, under the notch even when it swells', () => {
    for (const f of [land, port]) {
      const h = homeSpot(f);
      expect(h.h).toBeLessThanOrEqual(f.portrait ? HOME_H.portrait : HOME_H.landscape);
      expect(h.x).toBeLessThan(f.centreX - 100);
      // The field's top is 70 px under the view's; upright the top 56 px are the notch's.
      const viewTop = f.top - 70;
      expect(h.y - (h.h * LIT_SCALE) / 2).toBeGreaterThanOrEqual(
        viewTop + (f.portrait ? 56 : 0) - 0.01,
      );
    }
  });
  it('puts the climax cage upper-middle with a clear lane above the blaster', () => {
    for (const f of [land, port]) {
      const s = finalSpot(f);
      expect(s.x).toBe(f.centreX);
      expect(s.h).toBeCloseTo(homeSpot(f).h * finalScale(f.portrait));
      expect(finalBottom(f)).toBeLessThan(f.top + (f.bottom - f.top) * 0.6);
    }
  });
  it('eases focus both ways and clamps', () => {
    expect(stepFocus(0, true, 10)).toBe(1);
    expect(stepFocus(1, false, 10)).toBe(0);
    expect(stepFocus(0.5, true, 0.1)).toBeGreaterThan(0.5);
    expect(focusEase(0)).toBe(0);
    expect(focusEase(1)).toBe(1);
  });
  it('reads the padlock counter as progress', () => {
    expect(pipStates(0)).toEqual(['next', 'shut', 'shut']);
    expect(pipStates(2)).toEqual(['open', 'open', 'next']);
    expect(pipStates(3)).toEqual(['open', 'open', 'open']);
    expect(locksLeft(1)).toBe(2);
    expect(locksLeft(5)).toBe(0);
  });
});

describe('freed wrap-up', () => {
  it('goes to the next place on the journey, and nowhere after the last', () => {
    expect(nextPlaceId('garden')).toBe('kitchen');
    expect(nextPlaceId('nowhere')).toBeNull();
  });
  it('counts the tally up to the whole', () => {
    expect(tallyAt(1000, 0)).toBe(0);
    expect(tallyAt(1000, FREED.tallyToMs)).toBe(1000);
    expect(tallyAt(1000, FREED.tallyToMs + 500)).toBe(1000);
    expect(tallyAt(1000, 1300)).toBeGreaterThan(0);
  });
});

describe('sling lesson', () => {
  it('acts out press, pull, release, flight', () => {
    expect(teachFrame(0).hand).toBe(0);
    expect(teachFrame(TEACH.pullToMs).pull).toBe(1);
    expect(teachFrame(TEACH.holdToMs - 1).band).toBe(true);
    expect(teachFrame(TEACH.releaseToMs + 50).bolt).toBeGreaterThan(0);
    expect(teachFrame(TEACH.cycleMs + TEACH.pullToMs).pull).toBe(1);
  });
  it('shows until the first shot and again after idling', () => {
    const base = { shots: 0, idleMs: 0, pressing: false, cageWaiting: false, reminders: 0 };
    expect(shouldTeach(base)).toBe(true);
    expect(shouldTeach({ ...base, pressing: true })).toBe(false);
    expect(shouldTeach({ ...base, shots: 3, idleMs: 1000 })).toBe(false);
    expect(shouldTeach({ ...base, shots: 3, idleMs: TEACH.idleMs })).toBe(true);
    expect(shouldTeach({ ...base, shots: 30, idleMs: 9000, reminders: 2 })).toBe(false);
    expect(shouldTeach({ ...base, shots: 30, idleMs: TEACH.idleCageMs, cageWaiting: true })).toBe(
      true,
    );
  });
  it('drags back opposite the target and stays on screen', () => {
    const g = teachGeometry({ x: 640, y: 600 }, { x: 640, y: 300 }, 720);
    expect(g.angle).toBeCloseTo(-Math.PI / 2);
    expect(g.fingerEnd.y).toBeGreaterThan(g.anchor.y);
    expect(g.fingerEnd.y).toBeLessThanOrEqual(720 - TEACH.floorPx);
    expect(fingerAt(g, 0)).toEqual(g.anchor);
    const free = teachGeometry({ x: 640, y: 600 }, null, 720);
    expect(free.tip.y).toBeLessThan(600);
  });
});
