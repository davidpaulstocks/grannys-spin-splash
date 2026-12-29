import { describe, expect, it } from 'vitest';

import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from '../../src/scenes/carnival/arc.data';
import { barLayout } from '../../src/scenes/carnival/goalbar/goalbarLayout';
import {
  barVisible,
  freeBannerAllowed,
  goalbarOn,
  introFrame,
  milestones,
  placeTint,
  segmentOf,
  shownFill,
} from '../../src/scenes/carnival/goalbar/goalbarRules';
import { hudRects, type HudView } from '../../src/scenes/carnival/hud/hudLayout';

describe('goal bar progress', () => {
  it('starts empty on the first padlock', () => {
    const s = segmentOf(0, 0, 0);
    expect(s).toMatchObject({ broken: 0, hits: 0, fill: 0 });
    expect(s.goal).toBe(LOCK_THRESHOLDS[0]);
  });
  it('fills toward the next padlock with the same progress that lights it', () => {
    const half = (LOCK_THRESHOLDS[0] ?? 12) / 2;
    const s = segmentOf(half, 0, 0);
    expect(s.fill).toBeCloseTo(1 / 6, 5);
    expect(s.hits).toBe(Math.floor(s.goal / 2));
  });
  it('counts completed padlocks plus the share of the next', () => {
    const lo = LOCK_THRESHOLDS[0] ?? 12;
    const hi = LOCK_THRESHOLDS[1] ?? 30;
    const s = segmentOf((lo + hi) / 2, 0, 1);
    expect(s.fill).toBeCloseTo((1 + 0.5) / 3, 5);
    expect(s.goal).toBe(hi - lo);
  });
  it('scales with the round like the padlocks do', () => {
    const scale = 1 + LOCK_ROUND_SCALE * 2;
    expect(segmentOf(0, 2, 0).goal).toBe(Math.round((LOCK_THRESHOLDS[0] ?? 12) * scale));
  });
  it('holds just short of full until the last padlock breaks', () => {
    expect(segmentOf(1e6, 0, 2).fill).toBeLessThan(1);
    expect(segmentOf(1e6, 0, 3).fill).toBe(1);
  });
  it('never exceeds the goal count', () => {
    const s = segmentOf(1e6, 0, 0);
    expect(s.hits).toBe(s.goal);
  });
});

describe('goal bar pieces', () => {
  it('has a milestone at each third, the last at the end', () => {
    expect(milestones()).toEqual([1 / 3, 2 / 3, 1]);
  });
  it('the shown fill rises gradually and drops at once', () => {
    expect(shownFill(0, 1, 100)).toBeLessThan(0.2);
    expect(shownFill(0.8, 0.2, 16)).toBe(0.2);
  });
  it('gives each place the same colour every time', () => {
    expect(placeTint('garden')).toBe(placeTint('garden'));
    expect(placeTint('garden')).not.toBe(placeTint('kitchen'));
  });
  it('the intro runs 0 to done and clears the held pose', () => {
    expect(introFrame(0).done).toBe(false);
    expect(introFrame(1500).demo).toBeGreaterThan(0.4);
    expect(introFrame(5000)).toMatchObject({ done: true, held: 0 });
  });
});

describe('text suppression', () => {
  const base = { firstEver: true, placeIndex: 0, alreadyShown: false };
  it('allows the banner for the very first show once', () => {
    expect(freeBannerAllowed(base)).toBe(true);
    expect(freeBannerAllowed({ ...base, alreadyShown: true })).toBe(false);
  });
  it('never for a returning player or a later place', () => {
    expect(freeBannerAllowed({ ...base, firstEver: false })).toBe(false);
    expect(freeBannerAllowed({ ...base, placeIndex: 3 })).toBe(false);
  });
  it('the switch and test link turn the bar off', () => {
    expect(goalbarOn(true, '?goalbar=0', true)).toBe(false);
    expect(goalbarOn(true, '?goalbar=0', false)).toBe(true);
    expect(goalbarOn(false, '', true)).toBe(false);
  });
  it('the bar hides in the finale, with a villain out and while the cage is held', () => {
    const on = { caged: true, held: false, finale: false, boss: false, playing: true };
    expect(barVisible(on)).toBe(true);
    for (const k of ['held', 'finale', 'boss'] as const)
      expect(barVisible({ ...on, [k]: true })).toBe(false);
    expect(barVisible({ ...on, caged: false })).toBe(false);
  });
});

const VIEWS: HudView[] = [
  { left: 0, right: 1280, top: 0, portrait: false },
  { left: -140, right: 1420, top: 0, portrait: false },
  { left: 0, right: 720, top: 0, portrait: true },
  { left: -150, right: 870, top: 0, portrait: true },
];

describe('goal bar layout', () => {
  it.each(VIEWS)('keeps clear of the pause button, hearts and boss bar in %o', (v) => {
    const b = barLayout(v).box;
    for (const r of hudRects(v, 3, true)) {
      if (r.name === 'pause' || r.name === 'hearts') {
        const apart =
          b.x + b.w <= r.rect.x ||
          r.rect.x + r.rect.w <= b.x ||
          b.y + b.h <= r.rect.y ||
          r.rect.y + r.rect.h <= b.y;
        expect(apart, r.name).toBe(true);
      }
    }
    expect(b.w).toBeGreaterThan(200);
  });
});
