/** The reveal, the claim and the way in, as rules (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md section 7). */
import { describe, expect, it } from 'vitest';

import type { GangMember } from '../../src/scenes/carnival/gang/gang.data';
import { FIRST_TIMES, LATER_TIMES, PRESS } from '../../src/scenes/carnival/reward/reward.data';
import { gangKey, pickGang } from '../../src/scenes/carnival/reward/reveal/gangPictures';
import {
  CARD_SHARE,
  VILLAIN_TUCK,
  revealLayout,
  ringPoints,
} from '../../src/scenes/carnival/reward/reveal/revealLayout';
import { FLY_HOLD, FLY_LAND } from '../../src/scenes/carnival/wheel/flyRules';
import {
  REVEAL,
  RevealRun,
  diveFrame,
  gangPop,
  mapWindow,
  wayIn,
} from '../../src/scenes/carnival/reward/reveal/revealRules';

describe('the claim', () => {
  it('claims itself when the fuse has burnt: 600 ms after the pop, 1,100 the first time', () => {
    for (const [t, fuse] of [
      [LATER_TIMES, 600],
      [FIRST_TIMES, 1100],
    ] as const) {
      const r = new RevealRun(t);
      expect(r.due(t.popMs + fuse - 1)).toBe(false);
      expect(r.due(t.popMs + fuse)).toBe(true);
      expect(r.fuseLeft(t.popMs)).toBe(1);
      expect(r.fuseLeft(t.popMs + fuse)).toBe(0);
    }
  });

  it('a press claims at once once the fuse is lit, and does nothing while the card is popping', () => {
    const r = new RevealRun(LATER_TIMES);
    expect(r.press(LATER_TIMES.popMs - 1)).toBe('nothing');
    expect(r.press(LATER_TIMES.popMs)).toBe('claim');
    r.claim(350, 'map');
    expect(r.beat(350)).toBe('flight');
    expect(r.endAt).toBe(350 + LATER_TIMES.flightMs);
    expect(r.due(5000)).toBe(false);
  });
});

describe('the way in', () => {
  it('flies only over a map that is in; else the card is dived into, or cross-faded with reduced motion', () => {
    expect(wayIn('map', true)).toBe('map');
    expect(wayIn('map', false)).toBe('dive');
    expect(wayIn('none', true)).toBe('dive');
    expect(wayIn('fade', true)).toBe('fade');
  });

  it("the map's own flight is 1,600 ms, 2,100 the first time, and ends on the world's painting", () => {
    expect(LATER_TIMES.flightMs - REVEAL.tipMs).toBe(1600);
    expect(FIRST_TIMES.flightMs - REVEAL.tipMs).toBe(2100);
    for (const t of [LATER_TIMES, FIRST_TIMES]) {
      expect(mapWindow(0, t.flightMs)).toMatchObject({ tip: 0, open: 0, fly: 0, land: 0 });
      expect(mapWindow(1, t.flightMs)).toMatchObject({ tip: 1, open: 1, fly: 1, land: 1 });
    }
    expect(diveFrame(0)).toEqual({ grow: 0, land: 0 });
    expect(diveFrame(1)).toEqual({ grow: 1, land: 1 });
  });

  it('a press shortens the flight to 400 ms, once, with no jump and never back', () => {
    const r = new RevealRun(FIRST_TIMES);
    r.claim(1000, 'map');
    expect(r.press(1100)).toBe('hurryFlight');
    const before = r.flightK(1100);
    r.hurry(1100);
    expect(r.flightK(1100)).toBeCloseTo(before);
    expect(r.endAt).toBe(1000 + PRESS.flightMs);
    expect(r.press(1150)).toBe('nothing');
    let last = 0;
    for (let ms = 1000; ms <= r.endAt; ms += 10) {
      expect(r.flightK(ms)).toBeGreaterThanOrEqual(last);
      last = r.flightK(ms);
    }
    expect(last).toBe(1);
    expect(r.beat(r.endAt)).toBe('done');
  });

  it('with a curtain over its end the flight is shorter, so the change of world fits the cap', () => {
    const r = new RevealRun(LATER_TIMES);
    r.claim(0, 'map', true);
    expect(r.endAt).toBeCloseTo(LATER_TIMES.flightMs - REVEAL.behindMs);
    expect(r.flightK(r.endAt)).toBe(1);
    expect(r.endAt).toBeGreaterThan(REVEAL.curtainMs * 2);
  });

  it('even with that curtain the route is looked at for 350 ms and flown for 650, before the curtain moves', () => {
    for (const t of [LATER_TIMES, FIRST_TIMES]) {
      const own = t.flightMs - REVEAL.behindMs - REVEAL.tipMs;
      expect(FLY_HOLD * own).toBeGreaterThan(350);
      expect((FLY_LAND - FLY_HOLD) * own).toBeGreaterThan(650);
      expect((1 - FLY_LAND) * own).toBeLessThan(REVEAL.curtainMs + 60);
    }
  });

  it('a late press never makes the flight longer', () => {
    const r = new RevealRun(LATER_TIMES);
    r.claim(0, 'map');
    r.hurry(1680);
    expect(r.endAt).toBe(LATER_TIMES.flightMs);
  });
});

describe('the card', () => {
  const screens = {
    phone: { left: 280, right: 1000, top: -419, bottom: 1139 },
    tablet: { left: 195, right: 1085, top: -280, bottom: 1000 },
    desk: { left: 0, right: 1280, top: 0, bottom: 720 },
    wide: { left: -140, right: 1420, top: 0, bottom: 720 },
  };
  it.each(Object.entries(screens))('stands whole on a %s screen', (_n, s) => {
    const l = revealLayout(s);
    const share = l.portrait ? CARD_SHARE.upright : CARD_SHARE.sideways;
    expect(l.w / (s.right - s.left)).toBeLessThanOrEqual(share + 1e-9);
    const head = l.cy + l.villain.foot - l.villain.h;
    expect(l.villain.foot).toBeCloseTo(-l.h / 2 + l.villain.h * VILLAIN_TUCK);
    expect(head).toBeGreaterThan(s.top + 8);
    expect(l.cy + l.h / 2 + l.name.h / 2).toBeLessThan(s.bottom - 8);
    expect(l.cx - l.w / 2 - l.fuseGap).toBeGreaterThan(s.left + 4);
    for (const g of l.gang) {
      expect(l.cx + g.x + g.h * 0.6).toBeLessThanOrEqual(s.right);
      expect(l.cx + g.x - g.h * 0.6).toBeGreaterThanOrEqual(s.left);
    }
  });
  it('is 88% of an upright phone and 46% of a sideways screen', () => {
    expect(revealLayout(screens.phone).w).toBeCloseTo(720 * 0.88);
    expect(revealLayout(screens.desk).w).toBeCloseTo(1280 * 0.46);
  });
  it('the fuse runs evenly round it, clockwise from the top', () => {
    const p = ringPoints(600, 400, 40, 60);
    expect(p).toHaveLength(60);
    expect(p[0]?.x).toBeGreaterThan(0);
    expect(p[0]?.y).toBeCloseTo(-200);
    const gaps = p.map((q, i) => {
      const n = p[(i + 1) % 60] ?? q;
      return Math.hypot(n.x - q.x, n.y - q.y);
    });
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(2);
  });
});

describe('the gang', () => {
  const m = (id: string, role: string): GangMember =>
    ({ id, role, art: { type: 'visitor', id } }) as unknown as GangMember;
  const all = [
    m('a', 'fodder'),
    m('b', 'fodder'),
    m('c', 'flyer'),
    m('d', 'bruiser'),
    m('e', 'thief'),
  ];
  it('three of different kinds, only those whose pictures are in', () => {
    const got = pickGang(all, () => true);
    expect(got).toEqual([all[3], all[4], all[2]].map((x) => gangKey(x as GangMember)));
    const two = [all[0], all[1]].map((x) => gangKey(x as GangMember));
    expect(pickGang(all, (k) => two.includes(k))).toEqual(two);
    expect(pickGang(all, () => false)).toEqual([]);
  });
  it('they pop up 80 ms apart', () => {
    expect(REVEAL.gangStepMs).toBe(80);
    expect(gangPop(400, 300, 0, false)).toBeCloseTo(gangPop(480, 300, 1, false));
  });
});
