import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bossBarLayout } from '../../src/scenes/carnival/bossBarRules';
import { RAIL } from '../../src/scenes/carnival/progress/progress.data';
import {
  JOURNEY,
  bandCompletedBy,
  bandOf,
  bandProgress,
  busX,
  doneIndices,
  isMilestone,
  milestoneFrom,
  railLayout,
  railStops,
  roadStepOf,
  wantsWelcome,
  type RailView,
} from '../../src/scenes/carnival/progress/progressRules';
import type { SaveData } from '../../src/types/save';

/** Views the game really takes: upright phones (tall and 16:9), an upright tablet, sideways 16:9 and wide. */
const VIEWS = {
  tall: { left: 280, top: -419, width: 720, height: 1558, portrait: true },
  phone: { left: 280, top: -280, width: 720, height: 1280, portrait: true },
  tablet: { left: 120, top: -280, width: 1040, height: 1280, portrait: true },
  side: { left: 0, top: 0, width: 1280, height: 720, portrait: false },
  wide: { left: -140, top: 0, width: 1560, height: 720, portrait: false },
} as const;

const rail = (v: RailView): RailView => ({
  left: v.left,
  top: v.top,
  width: v.width,
  portrait: v.portrait,
});

describe('milestones: a band is five singers', () => {
  it('marks every fifth place and the last', () => {
    expect(JOURNEY).toBe(MAP_PLACES.length);
    const marks = MAP_PLACES.map((_, i) => i).filter((i) => isMilestone(i));
    expect(marks).toEqual([4, 9, 14, 19, 24]);
    expect(isMilestone(-1)).toBe(false);
    expect(isMilestone(25)).toBe(false);
  });
  it('finds the next milestone and its band', () => {
    expect(milestoneFrom(0)).toBe(4);
    expect(milestoneFrom(4)).toBe(4);
    expect(milestoneFrom(5)).toBe(9);
    expect(milestoneFrom(23)).toBe(24);
    expect(milestoneFrom(-1)).toBe(-1);
    expect(bandOf(9)).toEqual([5, 6, 7, 8, 9]);
    expect(bandOf(3)).toEqual([]);
    expect(bandProgress(9, new Set([5, 6, 7, 2]))).toEqual({ have: 3, need: 5 });
  });
  it('says a band is complete only when its fifth singer is freed', () => {
    expect(bandCompletedBy(9, new Set([5, 6, 7, 8, 9]))).toBe(true);
    expect(bandCompletedBy(9, new Set([5, 6, 7, 9]))).toBe(false);
    expect(bandCompletedBy(8, new Set([5, 6, 7, 8]))).toBe(false);
    expect(bandCompletedBy(4, new Set([0, 1, 2, 3, 4]))).toBe(true);
  });
});

describe('the rail in play', () => {
  it('shows the first world, its road ahead and no place before it', () => {
    const s = railStops(0, new Set(), 3);
    expect(s.map((x) => [x.index, x.role])).toEqual([
      [0, 'current'],
      [1, 'next'],
      [2, 'later'],
      [3, 'later'],
    ]);
  });
  it('shows the place before a middle world as freed or missed', () => {
    expect(railStops(12, new Set([11]), 2).map((x) => x.role)).toEqual([
      'done',
      'current',
      'next',
      'later',
    ]);
    expect(railStops(12, new Set(), 2)[0]?.role).toBe('missed');
    expect(railStops(13, new Set(), 2).find((x) => x.index === 14)?.milestone).toBe(true);
  });
  it('ends at the last world with the crown and nothing after it', () => {
    const s = railStops(24, new Set([23]), 3);
    expect(s.map((x) => x.index)).toEqual([23, 24]);
    expect(s[1]?.final).toBe(true);
    expect(s[1]?.milestone).toBe(true);
  });
  it('is one row whose only small marks are the five stones of the waves', () => {
    for (const v of Object.values(VIEWS)) {
      const ahead = RAIL.maxAhead[v.portrait ? 'portrait' : 'landscape'];
      const l = railLayout(rail(v), railStops(12, new Set([11]), ahead));
      expect(l.stones).toHaveLength(5);
      // The place before, the world being played and at most three ahead: one line of badges.
      expect(l.badges.length).toBeLessThanOrEqual(5);
      expect(l.badges.filter((b) => b.stop.role === 'current')).toHaveLength(1);
    }
  });
  it('moves the bus one stone a wave and parks it for the villain', () => {
    expect(roadStepOf(0, false)).toBe(0);
    expect(roadStepOf(3, false)).toBe(3);
    expect(roadStepOf(9, false)).toBe(5);
    expect(roadStepOf(1, true)).toBe(5);
  });
  for (const [name, v] of Object.entries(VIEWS))
    for (const at of [0, 12, 24])
      it(`fits between the coins and the hearts and clears the boss's name (${name}, world ${at + 1})`, () => {
        const ahead = RAIL.maxAhead[v.portrait ? 'portrait' : 'landscape'];
        const l = railLayout(rail(v), railStops(at, new Set([at - 1]), ahead));
        expect(l.left).toBeGreaterThanOrEqual(v.left + RAIL.coinZone - 0.5);
        expect(l.right).toBeLessThanOrEqual(v.left + v.width - RAIL.heartZone + 0.5);
        const name = bossBarLayout(v.left, v.left + v.width, v.top).nameTop;
        for (const b of l.badges) {
          expect(b.x - b.d / 2).toBeGreaterThanOrEqual(l.left - 0.5);
          expect(b.x + b.d / 2).toBeLessThanOrEqual(l.right + 0.5);
          expect(l.y + b.d / 2).toBeLessThanOrEqual(name);
          expect(l.y - b.d / 2).toBeGreaterThanOrEqual(v.top + 6);
        }
        for (let i = 1; i < l.badges.length; i++) {
          const a = l.badges[i - 1];
          const b = l.badges[i];
          if (a && b) expect(b.x - a.x).toBeGreaterThanOrEqual((a.d + b.d) / 2);
        }
        expect(l.badges.some((b) => b.stop.role === 'current')).toBe(true);
        expect(l.post === null).toBe(at > 0);
        expect(l.stones).toHaveLength(5);
        expect(l.stones[0]).toBeGreaterThan(l.roadFrom);
        expect(l.stones[4]).toBeLessThan(l.roadTo);
        expect(busX(l, 0)).toBe(l.roadFrom);
        expect(busX(l, 6)).toBe(l.roadTo);
        for (let s = 0; s < 6; s += 0.5) expect(busX(l, s + 0.5)).toBeGreaterThan(busX(l, s));
      });
});

describe('the welcome back', () => {
  it('is shown once a session, to a returning player past the first world', () => {
    const base = { seen: false, firstLaunch: false, index: 6, doneCount: 6 };
    expect(wantsWelcome(base)).toBe(true);
    expect(wantsWelcome({ ...base, seen: true })).toBe(false);
    expect(wantsWelcome({ ...base, firstLaunch: true })).toBe(false);
    expect(wantsWelcome({ ...base, index: 0 })).toBe(false);
    expect(wantsWelcome({ ...base, doneCount: 0 })).toBe(false);
  });
});

describe('what counts as done', () => {
  it('reads the album and the journey (an older save has only the journey)', () => {
    const save = {
      showStars: { kitchen: 3 },
      openedPlaces: [],
      carnivalFreed: { garden: 3 },
    } as unknown as SaveData;
    expect([...doneIndices(save)].sort((a, b) => a - b)).toEqual([0, 1]);
  });
});
