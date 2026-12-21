import { afterEach, describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { modelSeats } from '../../src/scenes/restore/cast/castLayout';
import { giftSpots } from '../../src/scenes/restore/gifts/giftLayout';
import { STAND, BOX } from '../../src/scenes/restore/gifts/gifts.data';
import { arcSpot, cageBoxOf, standPointOf } from '../../src/scenes/restore/leader/leaderArcRules';
import { BUBBLE, FIGURE } from '../../src/scenes/restore/row/row.data';
import {
  beatPhaseOf,
  bobLift,
  collectedOrder,
  groundY,
  planRow,
  rigRestHalf,
  shownCount,
  type RowView,
} from '../../src/scenes/restore/row/rowRules';
import { fullBandOf, musiciansFor, placeIndexOf } from '../../src/scenes/restore/restoreState';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => setViewWidth(DESIGN_WIDTH));

const SHAPES = [
  { width: 1280, height: 720, portrait: false },
  { width: 1560, height: 720, portrait: false },
  { width: 720, height: 1280, portrait: true },
  { width: 1040, height: 1280, portrait: true },
] as const;

function live(): RowView {
  return {
    left: view.left,
    right: view.right,
    bottom: view.bottom,
    height: view.height,
    centreX: view.centreX,
    portrait: view.portrait,
  };
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
const hits = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

describe('who stands in the collected band', () => {
  const journey = ['garden', 'kitchen', 'workshop', 'toyshop'];
  it('is the places done before this one, newest first', () => {
    const done = new Set(['garden', 'kitchen', 'toyshop']);
    expect(collectedOrder(journey, 'toyshop', (id) => done.has(id))).toEqual(['kitchen', 'garden']);
    expect(collectedOrder(journey, 'garden', () => false)).toEqual([]);
  });
  it('shows at most six, four on a phone', () => {
    expect(shownCount(9, false)).toBe(FIGURE.cap);
    expect(shownCount(9, true)).toBe(FIGURE.capLowPower);
    expect(shownCount(2, false)).toBe(2);
  });
});

describe('the beat', () => {
  it('uses the music when it runs and a steady fallback otherwise', () => {
    expect(beatPhaseOf(0.4, 123)).toBe(0.4);
    expect(beatPhaseOf(0, 260)).toBeCloseTo(0.5, 5);
  });
  it('lifts most on the beat', () => {
    expect(bobLift(0)).toBeGreaterThan(bobLift(0.5));
  });
});

describe.each(SHAPES)('the collected row at $width x $height', (shape) => {
  it('shows what fits, with every figure 48 px or more and clear of a phone`s top and bottom', () => {
    setViewSize(shape);
    const v = live();
    const plan = planRow(v, 20, true, false);
    expect(plan.figureHeight).toBeGreaterThanOrEqual(48);
    expect(plan.slots.length).toBeGreaterThanOrEqual(shape.portrait && shape.width < 800 ? 2 : 5);
    for (const s of plan.slots) {
      if (v.portrait) expect(s.y).toBeLessThanOrEqual(v.bottom - 40);
      expect(s.y - plan.figureHeight).toBeGreaterThan(v.bottom - v.height + 56);
      expect(s.x).toBeLessThan(v.right);
    }
    if (plan.bubble) {
      expect(plan.bubble.x + BUBBLE.diameter / 2).toBeLessThanOrEqual(v.right);
      if (v.portrait)
        expect(plan.bubble.y + BUBBLE.diameter / 2).toBeLessThanOrEqual(v.bottom - 40);
    }
    expect(plan.bubble).not.toBeNull();
    expect(planRow(v, 20, false, false).bubble).toBeNull();
  });

  it('never covers a seat, the cage, the stand, the box, the rig or itself', () => {
    setViewSize(shape);
    const v = live();
    const plan = planRow(v, 20, true, false);
    const figures: Box[] = plan.slots.map((s) => ({
      x: s.x - plan.figureHeight / 2,
      y: s.y - plan.figureHeight,
      width: plan.figureHeight,
      height: plan.figureHeight,
    }));
    const r = BUBBLE.diameter / 2;
    const bubble: Box[] = plan.bubble
      ? [{ x: plan.bubble.x - r, y: plan.bubble.y - r, width: r * 2, height: r * 2 }]
      : [];
    const things = [...figures, ...bubble];
    const spot = arcSpot({ centreX: v.centreX, bottom: v.bottom, portrait: v.portrait });
    const cage = cageBoxOf(spot);
    const gift = giftSpots(standPointOf(spot), cage, v.portrait);
    const standBox: Box = {
      x: gift.stand.x - STAND.plinthHalfWidth,
      y: gift.stand.y - STAND.plinthHeight - STAND.lift - STAND.pictureHeight,
      width: STAND.plinthHalfWidth * 2,
      height: STAND.plinthHeight + STAND.lift + STAND.pictureHeight,
    };
    const boxBox: Box = {
      x: gift.box.x - BOX.height / 2,
      y: gift.box.y - BOX.height,
      width: BOX.height,
      height: BOX.height,
    };
    for (const t of things) {
      for (const other of [cage, standBox, boxBox]) expect(hits(t, other)).toBe(false);
      // The rig at rest: its widest picture's half width either side of the middle.
      expect(t.x).toBeGreaterThanOrEqual(v.centreX + rigRestHalf(v));
    }
    // Figures do not stand on each other; the bubble stands clear of every figure.
    for (let i = 1; i < figures.length; i += 1) {
      const a = figures[i - 1] as Box;
      const b = figures[i] as Box;
      expect(b.x).toBeGreaterThanOrEqual(a.x + a.width * 0.85);
    }
    for (const b of bubble) for (const f of figures) expect(hits(b, f)).toBe(false);
    for (const world of WORLD_DEFS) {
      const n = musiciansFor(placeIndexOf(world.id), fullBandOf(world.id));
      for (const seat of modelSeats(world, n)) {
        for (const t of things) {
          const nearest = {
            x: Math.max(t.x, Math.min(seat.x, t.x + t.width)),
            y: Math.max(t.y, Math.min(seat.y, t.y + t.height)),
          };
          expect((nearest.x - seat.x) ** 2 + (nearest.y - seat.y) ** 2).toBeGreaterThanOrEqual(
            seat.r ** 2,
          );
        }
      }
    }
  });

  it('stands on the cage`s ground line', () => {
    setViewSize(shape);
    const v = live();
    const spot = arcSpot({ centreX: v.centreX, bottom: v.bottom, portrait: v.portrait });
    expect(groundY(v)).toBe(spot.footY);
  });
});
