import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bossBarLayout } from '../../src/scenes/carnival/bossBarRules';
import { PLAY_LINE_SHARE } from '../../src/scenes/carnival/playArea';
import { aheadRect, welcomeRects } from '../../src/scenes/carnival/progress/aheadPlace';
import { roadPlan } from '../../src/scenes/carnival/progress/aheadRows';
import {
  AHEAD,
  AHEAD_BEATS,
  RAIL,
  WELCOME,
} from '../../src/scenes/carnival/progress/progress.data';
import {
  JOURNEY,
  aheadLayout,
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
import {
  aheadFrame,
  glintAt,
  newWelcomeClock,
  skipWelcome,
  welcomeFrame,
} from '../../src/scenes/carnival/progress/roadBeats';
import { BAND, WIN } from '../../src/scenes/carnival/win/win.data';
import {
  PRIZE_SPOT,
  overlaps,
  rowFrame,
  winLayout,
  type Rect,
} from '../../src/scenes/carnival/win/winLayout';
import { rowPlan } from '../../src/scenes/carnival/win/winRules';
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

describe('the road ahead', () => {
  it('keeps the whole journey on the strip, badges for the place and the three after it', () => {
    for (const [at, first, last] of [
      [0, 0, 3],
      [12, 12, 15],
      [22, 21, 24],
      [24, 21, 24],
    ] as const) {
      const l = aheadLayout(400, at, 60);
      expect([l.first, l.last]).toEqual([first, last]);
      expect(l.xs).toHaveLength(JOURNEY);
      expect(l.xs[0]).toBeGreaterThanOrEqual(0);
      expect(l.xs[JOURNEY - 1]).toBeLessThanOrEqual(400);
      for (let i = 1; i < JOURNEY; i++) expect(l.xs[i]).toBeGreaterThan(l.xs[i - 1] ?? -1);
      const gapIn = (l.xs[first + 1] ?? 0) - (l.xs[first] ?? 0);
      expect(gapIn).toBeGreaterThanOrEqual(l.badgeD);
      expect(l.badgeD).toBeLessThanOrEqual(60);
      // The bus's lane lies between the place won and the next, clear of both badges.
      if (at + 1 < JOURNEY) {
        expect(l.laneTo - l.laneFrom).toBeCloseTo(AHEAD.lane, 6);
        expect(l.laneFrom).toBeGreaterThanOrEqual((l.xs[at] ?? 0) + l.badgeD / 2);
        expect(l.laneTo).toBeLessThanOrEqual((l.xs[at + 1] ?? 0) - l.badgeD / 2);
      } else expect(l.laneTo).toBe(l.laneFrom);
    }
  });
  it('upright, stands three big badges over the whole journey as a row of dots', () => {
    const h = AHEAD.paperH.portrait;
    for (const at of [0, 6, 23, 24]) {
      const p = roadPlan(373, 0, h, at, AHEAD.badge.portrait, true);
      expect(p.twoRows).toBe(true);
      expect(p.badges.length).toBe(3);
      expect(p.badges.some((b) => b.index === at)).toBe(true);
      expect(p.d).toBeGreaterThanOrEqual(56);
      expect(p.d).toBeLessThanOrEqual(AHEAD.badge.portrait);
      for (const b of p.badges) {
        expect(b.x - p.d / 2).toBeGreaterThanOrEqual(0);
        expect(b.x + p.d / 2).toBeLessThanOrEqual(373);
      }
      // The launcher's tag over a badge stays on the paper, and the badges clear the dots' row.
      expect(p.rowY - p.d / 2 - p.d * 0.62 * 0.92).toBeGreaterThanOrEqual(-h / 2);
      expect(p.rowY + p.d / 2).toBeLessThan(p.dotY - 8);
      expect(p.dotX).toHaveLength(JOURNEY);
      expect(p.dotY).toBeLessThan(h / 2);
      if (at + 1 < JOURNEY) expect(p.laneTo - p.laneFrom).toBeCloseTo(AHEAD.lane, 6);
    }
    const side = roadPlan(454, 0, AHEAD.paperH.landscape, 6, AHEAD.badge.landscape, false);
    expect(side.twoRows).toBe(false);
    expect(side.badges.length).toBe(4);
    expect(side.rowY).toBe(side.dotY);
  });
  const shelves = (v: (typeof VIEWS)[keyof typeof VIEWS]): Rect[] => {
    const l = winLayout(v, null, true);
    const size = l.portrait ? BAND.portraitSlots : BAND.lead + 1 + BAND.sideSlots;
    return rowFrame(l, rowPlan(12, new Set([9, 10, 11]), size, l.portrait ? size : BAND.sideSlots))
      .shelves;
  };
  for (const [name, v] of Object.entries(VIEWS))
    it(`stands clear of the card, the launcher held up and the band (${name})`, () => {
      const l = winLayout(v, null, true);
      const r = aheadRect(v, l, true);
      expect(r.w).toBeGreaterThan(260);
      expect(r.x - r.w / 2).toBeGreaterThanOrEqual(v.left);
      expect(r.x + r.w / 2).toBeLessThanOrEqual(v.left + v.width);
      expect(overlaps(r, { ...l.card, w: l.card.w + 24, h: l.card.h + 24 })).toBe(false);
      for (const s of shelves(v)) expect(overlaps(r, s)).toBe(false);
      if (v.portrait) {
        const prize = {
          x: l.centreX + PRIZE_SPOT.portraitX,
          y: v.top + v.height / 2 - PRIZE_SPOT.lift,
          w: PRIZE_SPOT.halfW * 2,
          h: 140,
        };
        expect(overlaps(r, prize)).toBe(false);
      }
      const bare = aheadRect(v, winLayout(v, null, false), false);
      expect(bare.h).toBeGreaterThanOrEqual(60);
    });
  for (const [name, v] of Object.entries(VIEWS))
    it(`the welcome back's card and road stay in the play area (${name})`, () => {
      const { card, road } = welcomeRects(v);
      const share = v.portrait ? PLAY_LINE_SHARE.portrait : PLAY_LINE_SHARE.landscape;
      const line = v.top + v.height * share;
      for (const r of [{ ...card, w: card.w + 34, h: card.h + 34 }, road]) {
        expect(r.y - r.h / 2).toBeGreaterThanOrEqual(v.top + 60);
        expect(r.y + r.h / 2).toBeLessThanOrEqual(line);
        expect(r.x - r.w / 2).toBeGreaterThanOrEqual(v.left);
        expect(r.x + r.w / 2).toBeLessThanOrEqual(v.left + v.width);
      }
      expect(overlaps({ ...card, w: card.w + 34, h: card.h + 34 }, road)).toBe(false);
      expect(card.w).toBeGreaterThan(300);
    });
});

describe('the beats', () => {
  it('brings the road ahead in at the stamp and drives the bus with the card', () => {
    const before = aheadFrame(AHEAD_BEATS.inAtMs - 1, WIN.diveAtMs, false);
    expect(before.in).toBe(0);
    const inMs = AHEAD_BEATS.inAtMs + AHEAD_BEATS.inMs;
    expect(aheadFrame(inMs, 9999, false).in).toBe(1);
    expect(aheadFrame(AHEAD_BEATS.busAtMs + AHEAD_BEATS.busMs, 9999, false).bus).toBe(1);
    const skipped = aheadFrame(400, 400, true);
    expect([skipped.in, skipped.bus, skipped.reveal, skipped.tag]).toEqual([1, 1, 1, 1]);
    expect(aheadFrame(500 + AHEAD_BEATS.outMs, 500, false).out).toBe(1);
  });
  it('keeps the end of a place under four and a half seconds with the road ahead', () => {
    expect(WIN.totalMs + AHEAD_BEATS.holdMs).toBeLessThanOrEqual(4500);
    expect(WIN.diveAtMs + AHEAD_BEATS.holdMs + WIN.diveMs).toBeLessThanOrEqual(4500);
  });
  it('glints the shadows further on in turn once the bus has arrived', () => {
    const at = AHEAD_BEATS.busAtMs + AHEAD_BEATS.busMs;
    expect(glintAt(at - 1, 2)).toBe(-1);
    expect(glintAt(at, 2)).toBe(0);
    expect(glintAt(at + AHEAD_BEATS.glintEveryMs, 2)).toBe(1);
    expect(glintAt(at, 0)).toBe(-1);
  });
  it('the welcome back lasts under a second and a half, and a press skips to a short dive', () => {
    expect(WELCOME.diveAtMs + WELCOME.diveMs).toBeLessThanOrEqual(1500);
    const c = newWelcomeClock();
    c.t = WELCOME.skipGuardMs - 1;
    expect(skipWelcome(c)).toBe(false);
    c.t = 400;
    expect(skipWelcome(c)).toBe(true);
    expect(skipWelcome(c)).toBe(false);
    c.t = 400 + WELCOME.skipDiveMs;
    expect(welcomeFrame(c).done).toBe(true);
    const fresh = newWelcomeClock();
    fresh.t = WELCOME.diveAtMs + WELCOME.diveMs;
    expect(welcomeFrame(fresh).done).toBe(true);
    fresh.t = WELCOME.inMs;
    expect(welcomeFrame(fresh).cardIn).toBe(1);
    expect(welcomeFrame(fresh).dim).toBe(1);
  });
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
    expect(AHEAD.ahead).toBe(3);
  });
});
