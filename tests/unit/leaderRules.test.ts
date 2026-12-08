import { afterEach, describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import {
  LEADER_BOB_PX,
  LEADER_HEIGHT,
  LEADER_MIN_HEIGHT,
  LEADER_OFFSET_X,
  bobLift,
  CAGED_COLOUR_SHARE,
  colourShare,
  leaderSpot,
  wallBottomFor,
} from '../../src/scenes/show/leaderRules';
import { CAGE_HEIGHT, creatureFitHeight } from '../../src/scenes/show/cageRules';
import { showLayout } from '../../src/scenes/show/showLayout';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

/** Granny is about 111 px wide (config.ts, GRANNY_WIDTH's comment), so 56 each side of the middle. */
const GRANNY_HALF_WIDTH = 56;

const SIZES = [
  { width: 1280, height: 720, portrait: false },
  { width: 1560, height: 720, portrait: false },
  { width: 720, height: 1280, portrait: true },
  { width: 720, height: 1560, portrait: true },
  { width: 1040, height: 1280, portrait: true },
] as const;

describe('leaderSpot', () => {
  for (const size of SIZES) {
    it(`keeps clear of the bar, the wall and Granny at ${size.width}x${size.height}`, () => {
      setViewSize(size);
      const bar = showLayout().bar;
      for (const world of WORLD_DEFS) {
        const spot = leaderSpot(wallBottomFor(world.id));
        const half = spot.height * 0.5;
        expect(spot.height).toBeGreaterThanOrEqual(LEADER_MIN_HEIGHT);
        expect(spot.height).toBeLessThanOrEqual(LEADER_HEIGHT);
        // Above the bar, below the wall.
        expect(spot.footY).toBeLessThanOrEqual(bar.y);
        expect(spot.footY - spot.height).toBeGreaterThanOrEqual(wallBottomFor(world.id) - 1);
        // Inside the screen, and left of Granny's body.
        expect(spot.x - half).toBeGreaterThanOrEqual(view.left);
        expect(spot.x + half).toBeLessThan(view.centreX - GRANNY_HALF_WIDTH);
      }
    });
  }

  for (const size of SIZES) {
    it(`fits the cage in the same strip at ${size.width}x${size.height}`, () => {
      setViewSize(size);
      const bar = showLayout().bar;
      for (const world of WORLD_DEFS) {
        const wall = wallBottomFor(world.id);
        const spot = leaderSpot(wall);
        const cageLeft = spot.x - spot.cageWidth / 2;
        const cageRight = spot.x + spot.cageWidth / 2;
        // Above the bar, below the wall, inside the screen, left of Granny's body.
        expect(spot.cageHeight).toBeGreaterThanOrEqual(LEADER_MIN_HEIGHT);
        expect(spot.cageHeight).toBeLessThanOrEqual(CAGE_HEIGHT);
        expect(spot.footY).toBeLessThanOrEqual(bar.y);
        expect(spot.footY - spot.cageHeight).toBeGreaterThanOrEqual(wall - 1);
        expect(cageLeft).toBeGreaterThanOrEqual(view.left);
        expect(cageRight).toBeLessThan(view.centreX - GRANNY_HALF_WIDTH);
        // The creature fits inside it.
        const inside = creatureFitHeight(spot.cageWidth, spot.cageHeight, 0.8);
        expect(inside).toBeLessThan(spot.cageHeight);
      }
    });
  }

  it('stands left of Granny by a fixed offset', () => {
    setViewSize(SIZES[0]);
    expect(leaderSpot(400).x).toBe(view.centreX - LEADER_OFFSET_X);
  });

  it('is full height where the wall is high and squeezed where it is low', () => {
    setViewSize(SIZES[0]);
    expect(leaderSpot(300).height).toBe(LEADER_HEIGHT);
    expect(leaderSpot(560).height).toBeLessThan(LEADER_HEIGHT);
  });
});

describe('colourShare', () => {
  it('starts a caged leader half in colour and returns the rest a third per act', () => {
    expect(colourShare(0, false)).toBe(CAGED_COLOUR_SHARE);
    expect(colourShare(1, false)).toBeCloseTo(CAGED_COLOUR_SHARE + (1 - CAGED_COLOUR_SHARE) / 3);
    expect(colourShare(3, false)).toBe(1);
  });
  it('is all colour in a place already restored', () => {
    expect(colourShare(0, true)).toBe(1);
  });
});

describe('bobLift', () => {
  it('lifts on the beat and stays within its range', () => {
    expect(bobLift(0)).toBeCloseTo(LEADER_BOB_PX);
    expect(bobLift(0.5)).toBeCloseTo(0);
    for (let p = -1; p < 3; p += 0.07) {
      expect(bobLift(p)).toBeGreaterThanOrEqual(0);
      expect(bobLift(p)).toBeLessThanOrEqual(LEADER_BOB_PX + 1e-9);
    }
  });
});
