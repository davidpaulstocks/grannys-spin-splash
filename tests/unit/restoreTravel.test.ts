import { afterEach, describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { modelSeats } from '../../src/scenes/restore/cast/castLayout';
import { arcSpot, cageBoxOf } from '../../src/scenes/restore/leader/leaderArcRules';
import {
  BUS_ARRIVE_MS,
  BUS_LEAVE_MS,
  HANDOVER_BUDGET_MS,
  WIPE_MS,
} from '../../src/scenes/restore/restore.data';
import { fullBandOf, musiciansFor, placeIndexOf } from '../../src/scenes/restore/restoreState';
import { BUS_FIT } from '../../src/scenes/restore/travel/travel.data';
import {
  busBox,
  busLayout,
  busXAt,
  handoverStep,
  holdCapMs,
  hopOffset,
  leaveMs,
  wipeProgress,
} from '../../src/scenes/restore/travel/travelTimeline';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => setViewWidth(DESIGN_WIDTH));

const SHAPES = [
  { width: 1280, height: 720, portrait: false },
  { width: 1560, height: 720, portrait: false },
  { width: 720, height: 1280, portrait: true },
  { width: 1040, height: 1280, portrait: true },
] as const;

describe.each(SHAPES)('the bus at $width x $height', (shape) => {
  it('parks clear of the cage and of every seat of every place, on the cage ground line', () => {
    setViewSize(shape);
    const cage = cageBoxOf(
      arcSpot({ centreX: view.centreX, bottom: view.bottom, portrait: view.portrait }),
    );
    for (const world of WORLD_DEFS) {
      const n = musiciansFor(placeIndexOf(world.id), fullBandOf(world.id));
      const seats = modelSeats(world, n);
      const layout = busLayout({
        left: view.left,
        right: view.right,
        portrait: view.portrait,
        cage,
        seats,
      });
      const box = busBox(layout, layout.parkedX);
      expect(layout.groundY, world.id).toBe(cage.y + cage.height);
      expect(box.x, world.id).toBeGreaterThan(cage.x + cage.width);
      expect(box.x + box.width, world.id).toBeLessThanOrEqual(view.right);
      expect(layout.height, world.id).toBeGreaterThanOrEqual(BUS_FIT.minHeight);
      for (const s of seats) {
        const nx = Math.max(box.x, Math.min(s.x, box.x + box.width));
        const ny = Math.max(box.y, Math.min(s.y, box.y + box.height));
        expect(Math.hypot(s.x - nx, s.y - ny), `${world.id} seat`).toBeGreaterThanOrEqual(s.r);
      }
      expect(layout.startX + layout.width / 2).toBeLessThan(view.left);
      expect(layout.endX - layout.width / 2).toBeGreaterThan(view.right);
    }
  });
});

describe('the drive', () => {
  const layout = busLayout({
    left: 0,
    right: 1280,
    portrait: false,
    cage: { x: 100, y: 500, width: 160, height: 190 },
    seats: [],
  });
  it('goes from off the left edge to parked, then out past the right edge, never backwards', () => {
    let last = -Infinity;
    for (let p = 0; p <= 1.0001; p += 0.1) {
      const x = busXAt(layout, 'arriving', p);
      expect(x).toBeGreaterThanOrEqual(last);
      last = x;
    }
    expect(busXAt(layout, 'arriving', 0)).toBe(layout.startX);
    expect(busXAt(layout, 'arriving', 1)).toBe(layout.parkedX);
    expect(busXAt(layout, 'leaving', 0)).toBe(layout.parkedX);
    expect(busXAt(layout, 'leaving', 1)).toBe(layout.endX);
    expect(busXAt(layout, 'parked', 0.5)).toBe(layout.parkedX);
    expect(busXAt(layout, 'arriving', 2)).toBe(layout.parkedX);
  });
  it('hops only while moving and stays small', () => {
    expect(hopOffset('parked', 0.5)).toBe(0);
    expect(hopOffset('arriving', 0)).toBe(0);
    expect(hopOffset('arriving', 1)).toBe(0);
    for (let p = 0; p <= 1; p += 0.05)
      expect(hopOffset('leaving', p)).toBeLessThanOrEqual(BUS_FIT.offscreen);
  });
});

describe('the hand-over', () => {
  it('fits the budget: the drive off, the wipe, then a grace that ends the wait', () => {
    expect(leaveMs()).toBe(BUS_LEAVE_MS + WIPE_MS);
    expect(leaveMs() + holdCapMs()).toBe(HANDOVER_BUDGET_MS);
    expect(BUS_ARRIVE_MS).toBeGreaterThan(0);
  });
  it('goes at once with the art in, waits for it otherwise, and goes anyway at the cap', () => {
    expect(handoverStep(true, 0)).toBe('go');
    expect(handoverStep(false, 0)).toBe('wait');
    expect(handoverStep(false, holdCapMs() - 1)).toBe('wait');
    expect(handoverStep(false, holdCapMs())).toBe('go');
  });
  it('wipes from nothing to the whole screen in WIPE_MS', () => {
    expect(wipeProgress(0)).toBe(0);
    expect(wipeProgress(WIPE_MS / 2)).toBeCloseTo(0.5);
    expect(wipeProgress(WIPE_MS * 3)).toBe(1);
  });
});
