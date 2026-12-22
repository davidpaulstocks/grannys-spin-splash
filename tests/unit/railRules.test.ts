import { describe, expect, it } from 'vitest';

import { SpinnerState } from '../../src/entities/spinner/spinner.types';
import {
  COUNT_BY_PLACE,
  FALLBACK_ICONS,
  HIT_SPIN,
  PAY_BASE,
  RAIL_LAYOUTS,
  RAIL_MAX,
  RAIL_R,
  HIT_RADIUS_SCALE,
  RAIL_LAYOUTS_TALL,
} from '../../src/scenes/carnival/rails/rails.data';
import { railIcons } from '../../src/scenes/carnival/rails/railIcons';
import { railsOnFor } from '../../src/scenes/carnival/rails/railsArm';
import {
  advance,
  isTall,
  chooseRails,
  resolvePath,
  layoutFor,
  payFor,
  pathClear,
  pingPong,
  railCount,
  railPoint,
  slide,
  slideOffsetX,
  spinAfterDecay,
  spinAfterHit,
  spread,
  stateOf,
  type RailPath,
} from '../../src/scenes/carnival/rails/railRules';

const BOX = { left: 0, right: 1280, top: 70, bottom: 570 };
const LINE: RailPath = { kind: 'line', a: { x: 100, y: 200 }, b: { x: 500, y: 200 } };
const OVAL: RailPath = { kind: 'oval', c: { x: 640, y: 300 }, rx: 100, ry: 50 };

describe('railRules', () => {
  it('goes along a line and back', () => {
    expect(railPoint(LINE, 0)).toEqual({ x: 100, y: 200 });
    expect(railPoint(LINE, 1).x).toBeCloseTo(500);
    expect(railPoint(LINE, 2).x).toBeCloseTo(100);
    expect(railPoint(LINE, 0.5).x).toBeCloseTo(300);
    expect(railPoint(LINE, 1.5).x).toBeCloseTo(300);
    expect(pingPong(0.25)).toBeCloseTo(0.5);
  });

  it('goes round an oval and returns after a lap', () => {
    const p0 = railPoint(OVAL, 0);
    const p1 = railPoint(OVAL, 1);
    expect(p1.x).toBeCloseTo(p0.x);
    expect(p1.y).toBeCloseTo(p0.y);
    expect(railPoint(OVAL, 0.25).y).toBeCloseTo(350);
  });

  it('advances faster when boosted', () => {
    expect(advance(0, 1, 5, 1)).toBeCloseTo(0.2);
    expect(advance(0, 1, 5, 2)).toBeCloseTo(0.4);
  });

  it('raises spin per hit up to the cap and decays to zero', () => {
    expect(spinAfterHit(0)).toBe(HIT_SPIN);
    expect(spinAfterHit(95)).toBe(100);
    expect(spinAfterDecay(100, 3)).toBeLessThanOrEqual(0 + 100 - 3 * 30);
    expect(spinAfterDecay(100, 3.1)).toBe(0);
    expect(spinAfterDecay(5, 1)).toBe(0);
  });

  it('reads the old spinners states and pays x1, x2, x4 by speed', () => {
    expect(stateOf(0)).toBe(SpinnerState.STOPPED);
    expect(stateOf(20)).toBe(SpinnerState.SLOW);
    expect(stateOf(60)).toBe(SpinnerState.MEDIUM);
    expect(stateOf(100)).toBe(SpinnerState.FULL);
    expect(payFor(20)).toBe(PAY_BASE);
    expect(payFor(60)).toBe(PAY_BASE * 2);
    expect(payFor(100)).toBe(PAY_BASE * 4);
  });

  it('has 2 rails early, growing to 4, never over the maximum', () => {
    expect(railCount(0)).toBe(2);
    expect(railCount(8)).toBe(3);
    expect(railCount(16)).toBe(4);
    expect(railCount(24)).toBe(4);
    for (const [, n] of COUNT_BY_PLACE) expect(n).toBeLessThanOrEqual(RAIL_MAX);
    for (let i = 0; i < 40; i++) expect(railCount(i)).toBeLessThanOrEqual(RAIL_MAX);
  });

  it('gives each of the first places its own layout and cycles the rest', () => {
    expect(layoutFor('garden', 0)).toBe(RAIL_LAYOUTS[0]);
    expect(layoutFor('kitchen', 1)).not.toBe(layoutFor('garden', 0));
    expect(layoutFor('somewhere', 7)).toBe(RAIL_LAYOUTS[7 % RAIL_LAYOUTS.length]);
  });

  it('keeps rails clear of a zone and drops those that touch it', () => {
    const zones = [{ x: 300, y: 200, r: 60 }];
    expect(pathClear(LINE, zones)).toBe(false);
    expect(pathClear({ ...LINE, a: { x: 100, y: 400 }, b: { x: 500, y: 400 } }, zones)).toBe(true);
    const chosen = chooseRails(layoutFor('garden', 0), 2, BOX, [{ x: 640, y: 530, r: 200 }]);
    expect(chosen.length).toBe(2);
    for (const p of chosen) expect(pathClear(p, [{ x: 640, y: 530, r: 200 }])).toBe(true);
  });

  it('slides in and out over time and starts from the nearer edge', () => {
    expect(slide(0, 350, true, 700)).toBeCloseTo(0.5);
    expect(slide(1, 700, false, 700)).toBe(0);
    expect(slide(0.9, 700, true, 700)).toBe(1);
    expect(slideOffsetX(1, 100, 0, 1280)).toBeCloseTo(0);
    expect(slideOffsetX(0, 100, 0, 1280)).toBeLessThan(0);
    expect(slideOffsetX(0, 1200, 0, 1280)).toBeGreaterThan(0);
  });

  it('spreads picks evenly', () => {
    expect(spread([1, 2, 3, 4, 5, 6, 7, 8], 4)).toEqual([1, 3, 5, 7]);
    expect(spread([1, 2], 4)).toEqual([1, 2]);
  });

  it('wears painted instruments of the place band, filled from the fallback list', () => {
    const icons = railIcons('garden');
    expect(icons.length).toBe(RAIL_MAX);
    expect(new Set(icons.map((i) => i.icon)).size).toBe(icons.length);
    const own = icons.filter((i) => i.seat !== null);
    expect(own.length).toBeGreaterThan(0);
    for (const i of icons.filter((x) => x.seat === null)) expect(FALLBACK_ICONS).toContain(i.icon);
  });

  it('is on unless the address says rails:off', () => {
    expect(railsOnFor('')).toBe(true);
    expect(railsOnFor('?verb=carnival')).toBe(true);
    expect(railsOnFor('?arm=rails:off')).toBe(false);
    expect(railsOnFor('?arm=gong:on,rails:off')).toBe(false);
    expect(railsOnFor('?arm=rails:on')).toBe(true);
  });
});

describe('the layouts on a wide screen', () => {
  const zones = [
    { x: 640, y: 680, r: 200 },
    { x: 1184, y: 150, r: 150 },
    { x: 190, y: 175, r: 132 },
  ];
  it('keep at least three clear rails each, the first two always', () => {
    for (const layout of RAIL_LAYOUTS) {
      const chosen = chooseRails(layout, 4, BOX, zones);
      expect(chosen.length).toBeGreaterThanOrEqual(3);
      expect(chooseRails(layout, 2, BOX, zones).length).toBe(2);
    }
  });
});

describe('the layouts on an upright screen', () => {
  const tall = { left: 280, right: 1000, top: -349, bottom: 989 };
  const zones = [
    { x: 640, y: 1099, r: 200 },
    { x: 904, y: -269, r: 150 },
    { x: 380, y: -150, r: 132 },
  ];
  it('is tall, and keeps at least two clear rails in every layout and place', () => {
    expect(isTall(tall)).toBe(true);
    expect(isTall(BOX)).toBe(false);
    for (const [i] of RAIL_LAYOUTS.entries()) {
      const chosen = chooseRails(layoutFor('somewhere', i, true), 4, tall, zones);
      expect(chosen.length).toBeGreaterThanOrEqual(3);
    }
    for (const id of ['garden', 'kitchen', 'workshop', 'toyshop', 'funfair', 'disco'])
      expect(chooseRails(layoutFor(id, 0, true), 2, tall, zones).length).toBe(2);
  });
});

describe('the rails sit in the shooting field and are easy to hit', () => {
  it('has discs with a hit radius of at least 60 px', () => {
    expect(RAIL_R * HIT_RADIUS_SCALE).toBeGreaterThanOrEqual(60);
  });
  it('keeps every upright rail between 36 and 64% of the screen height', () => {
    // A phone's view: 1558 tall from y -419, the playfield 70 px in from the top, 150 from the bottom.
    const top = -419;
    const height = 1558;
    const tall = { left: 280, right: 1000, top: top + 70, bottom: top + height - 150 };
    for (const layout of RAIL_LAYOUTS_TALL)
      for (const def of layout) {
        const p = resolvePath(def, tall);
        const ys = p.kind === 'line' ? [p.a.y, p.b.y] : [p.c.y - p.ry, p.c.y + p.ry];
        for (const y of ys) {
          const share = (y - top) / height;
          expect(share).toBeGreaterThan(0.36);
          expect(share).toBeLessThan(0.64);
        }
      }
  });
});
