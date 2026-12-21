import { afterEach, describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import {
  CAGE_FOOT_GAP_PX,
  CAGE_MIN_HEIGHT_PX,
  MIN_SEAT_DIAMETER_PX,
  RIG_FLOOR_SHARE,
} from '../../src/scenes/restore/cast/cast.data';
import {
  clampWallArea,
  liftSeats,
  modelSeats,
  seatProblems,
  smallestDiameter,
} from '../../src/scenes/restore/cast/castLayout';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  rigLift,
} from '../../src/scenes/show/rig/rigRules';
import { showLayout } from '../../src/scenes/show/showLayout';
import { fullBandOf, musiciansFor, placeIndexOf } from '../../src/scenes/restore/restoreState';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

const SHAPES = [
  { width: 1280, height: 720, portrait: false },
  { width: 1560, height: 720, portrait: false },
  { width: 720, height: 1280, portrait: true },
  { width: 1040, height: 1280, portrait: true },
] as const;

/** The rig's floor circle (BarrelRig.floor) on the live view. */
function rigFloor() {
  const height = view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
  return { x: view.centreX, y: view.bottom - rigLift(view.portrait), r: height * RIG_FLOOR_SHARE };
}

/** A cage of the least height on the ground line, left of centre (the Show's strip), over the width a cage is. */
function cageBox() {
  const foot = showLayout().bar.y - CAGE_FOOT_GAP_PX;
  const width = CAGE_MIN_HEIGHT_PX;
  const centre = view.centreX - (view.portrait ? 215 : 250);
  return { x: centre - width / 2, y: foot - CAGE_MIN_HEIGHT_PX, width, height: CAGE_MIN_HEIGHT_PX };
}

describe.each(SHAPES)('the cast seats at $width x $height', (shape) => {
  it('keeps every seat of every place clear of the others, the cage, the rig and the top of a phone', () => {
    setViewSize(shape);
    const keep = {
      rects: [cageBox()],
      circles: [rigFloor()],
      ...(shape.portrait ? { uprightTop: view.top } : {}),
    };
    for (const world of WORLD_DEFS) {
      const n = musiciansFor(placeIndexOf(world.id), fullBandOf(world.id));
      const seats = modelSeats(world, n);
      expect(seats).toHaveLength(n);
      expect(seatProblems(seats, keep), world.id).toEqual([]);
    }
  });

  it(
    shape.portrait
      ? 'is at least 96 px across on a phone'
      : 'is at least 45 px across and never smaller than the plain wall made it',
    () => {
      setViewSize(shape);
      for (const world of WORLD_DEFS) {
        const n = musiciansFor(placeIndexOf(world.id), fullBandOf(world.id));
        const d = smallestDiameter(modelSeats(world, n));
        expect(d, world.id).toBeGreaterThanOrEqual(
          shape.portrait ? MIN_SEAT_DIAMETER_PX - 0.5 : 45,
        );
      }
    },
  );
});

describe('lifting seats', () => {
  it('grows a small seat to the minimum where its neighbours allow, and never touches a big one', () => {
    const seats = [
      { x: 0, y: 0, r: 30 },
      { x: 300, y: 0, r: 60 },
    ];
    const out = liftSeats(seats, 96);
    expect(out[0]?.r).toBe(48);
    expect(out[1]?.r).toBe(60);
  });

  it('gives back the extra where two lifted seats would touch', () => {
    const seats = [
      { x: 0, y: 0, r: 30 },
      { x: 90, y: 0, r: 30 },
    ];
    const out = liftSeats(seats, 96);
    const gap = Math.hypot(90, 0) - (out[0]?.r ?? 0) - (out[1]?.r ?? 0);
    expect(gap).toBeGreaterThanOrEqual(5.99);
    expect(out[0]?.r).toBeGreaterThanOrEqual(30);
  });

  it('is empty for no seats', () => {
    expect(liftSeats([], 96)).toEqual([]);
  });
});

describe('keeping room for the cage', () => {
  it('raises a wall that runs low and leaves a high one alone', () => {
    const low = { x: 0, y: 100, width: 800, height: 440 };
    expect(clampWallArea(low, 478)).toEqual({ x: 0, y: 100, width: 800, height: 378 });
    const high = { x: 0, y: 100, width: 800, height: 300 };
    expect(clampWallArea(high, 478)).toBe(high);
    expect(clampWallArea(low, 120).height).toBe(200);
  });
});

describe('seatProblems', () => {
  it('names an overlap, a keep-out, the top of the screen and a thin seat', () => {
    const seats = [
      { x: 100, y: 100, r: 50 },
      { x: 140, y: 100, r: 50 },
      { x: 400, y: 40, r: 20 },
    ];
    const problems = seatProblems(seats, {
      rects: [{ x: 380, y: 30, width: 60, height: 60 }],
      circles: [{ x: 100, y: 100, r: 60 }],
      uprightTop: 0,
      minDiameter: 96,
    });
    expect(problems.join(' ')).toMatch(/overlaps seat 1/);
    expect(problems.join(' ')).toMatch(/keep-out box 0/);
    expect(problems.join(' ')).toMatch(/keep-out disc 0/);
    expect(problems.join(' ')).toMatch(/top of the screen/);
    expect(problems.join(' ')).toMatch(/seat 2 is 40 px across/);
    expect(seatProblems([], { rects: [], circles: [] })).toEqual([]);
  });
});
