import { afterEach, describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { ghostSpot, pickGhostSlot } from '../../src/scenes/concert/ghostSeatRules';
import { planNextGhost, resetGhostPlan } from '../../src/scenes/concert/ghostSlot';
import {
  clearanceOf,
  isClearOf,
  KEEP_OUT_PX,
  keepOutBoxes,
  nudgeOffVisitor,
} from '../../src/scenes/concert/keepOut';
import {
  gigWallArea,
  pausePointOn,
  PAUSE_DRAW_SIZE,
  PAUSE_HIT_SIZE,
} from '../../src/scenes/game/gigLayout';
import { isDeliberatePause } from '../../src/ui/pauseRules';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view, viewSizeFor } from '../../src/utils/view';

afterEach(() => {
  resetGhostPlan();
  setViewWidth(DESIGN_WIDTH);
});

const SIZES: readonly (readonly [number, number])[] = [
  [314, 560],
  [360, 640],
  [390, 844],
  [414, 896],
  [896, 414],
];
/** The wall a world without its own area uses (wallBuilder's WALL_AREA). */
const DEFAULT_WALL = { x: 110, y: 130, width: 1060, height: 360 };
const GARDEN = WORLD_DEFS.find((w) => w.id === 'garden');

describe('the pause button', () => {
  it('is drawn at 60% of its old size with a tap zone over the 44 px minimum', () => {
    expect(PAUSE_DRAW_SIZE / 96).toBeLessThanOrEqual(0.61);
    // Poki's smallest frame, 640x360, shows 1280 logical px in 640 CSS px.
    expect(PAUSE_HIT_SIZE * (640 / 1280)).toBeGreaterThanOrEqual(44);
    // The narrowest upright phone in the matrix, 314 CSS px for the 720-wide view.
    expect(PAUSE_HIT_SIZE * (314 / 720)).toBeGreaterThanOrEqual(41);
  });

  it('pauses only on a release by the same finger after a 300 ms press', () => {
    expect(isDeliberatePause(true, 300, 300)).toBe(true);
    expect(isDeliberatePause(true, 299, 300)).toBe(false);
    expect(isDeliberatePause(false, 900, 300)).toBe(false);
  });
});

describe('keep-out rules', () => {
  it('measures a ring from the box edge, negative when they overlap', () => {
    const box = { x: 100, y: 100, width: 100, height: 100 };
    expect(clearanceOf({ x: 300, y: 150 }, 20, [box])).toBe(80);
    expect(clearanceOf({ x: 150, y: 150 }, 20, [box])).toBe(-20);
    expect(isClearOf({ x: 300, y: 150 }, 10, [box], 90)).toBe(true);
    expect(isClearOf({ x: 250, y: 150 }, 10, [box], 90)).toBe(false);
  });

  it('prefers clear places and, when none is clear, the clearest', () => {
    const slots = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 20, y: 0 },
    ];
    const clear = [10, 200, 120];
    expect(pickGhostSlot(slots, null, 0, (g) => clear[g] ?? 0, 90)).not.toBe(0);
    expect(pickGhostSlot(slots, null, 0, (g) => [10, 50, 20][g] ?? 0, 90)).toBe(1);
  });

  it('nudges a target one radius off an overlapping visitor, else leaves it', () => {
    const target = { x: 100, y: 100, radius: 50 };
    const away = nudgeOffVisitor(target, { x: 120, y: 100, radius: 40 });
    expect(away.x).toBeCloseTo(50);
    expect(away.y).toBeCloseTo(100);
    expect(nudgeOffVisitor(target, { x: 400, y: 100, radius: 40 })).toEqual({ x: 100, y: 100 });
    expect(nudgeOffVisitor(target, null)).toEqual({ x: 100, y: 100 });
    // Dead on top of each other: still moves, away from the pause corner.
    expect(nudgeOffVisitor(target, { x: 100, y: 100, radius: 40 }).x).toBe(50);
  });
});

describe('the empty target keeps away from the pause button and the pill', () => {
  for (const [w, h] of SIZES) {
    it(`at ${w}x${h} every chair of the Garden stands as far from both as any place can`, () => {
      setViewSize(viewSizeFor(w, h, true));
      if (!GARDEN) throw new Error('no garden');
      const area = gigWallArea(GARDEN.wallArea ?? DEFAULT_WALL);
      const boxes = keepOutBoxes(view);
      expect(pausePointOn(view).x).toBeLessThanOrEqual(view.right);
      for (let seated = 1; seated <= 4; seated++) {
        resetGhostPlan();
        const slot = planNextGhost('garden', area, seated);
        const picked = ghostSpot(area, seated, slot);
        const got = clearanceOf(picked, picked.radius, boxes);
        let best = -Infinity;
        for (let g = 0; g <= seated; g++) {
          const s = ghostSpot(area, seated, g);
          best = Math.max(best, clearanceOf(s, s.radius, boxes));
        }
        // Clear by the full 90 px whenever any place is; otherwise the clearest place there is.
        if (best >= KEEP_OUT_PX) expect(got).toBeGreaterThanOrEqual(KEEP_OUT_PX);
        else expect(got).toBeGreaterThanOrEqual(best - 1e-6);
      }
    });
  }
});
