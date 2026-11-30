import { afterEach, describe, expect, it } from 'vitest';

import {
  aimPivot,
  bandMaxPerRow,
  gigWallArea,
  goalCardPoint,
  pausePoint,
  portraitWallArea,
  stageCentreY,
  timerPoint,
  waterBarRect,
} from '../../src/scenes/game/gigLayout';
import { layoutBand } from '../../src/utils/grid';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

const GARDEN_WALL = { x: 110, y: 130, width: 1060, height: 360 };
/** The score plate's bottom, the pause button's and timer pill's sizes, Granny's height and the water bar (config.ts, ScoreBar.ts). */
const PLATE_BOTTOM = 116;
const PAUSE = 96;
const TIMER = { w: 96, h: 56 };
const GRANNY_FROM_BOTTOM = 184;
const GRANNY_HEIGHT = 216;
const WATER_BAR = { margin: 96, y: 648, height: 48 };

describe('a gig sideways keeps every place it has always had', () => {
  it('hands back the landscape values', () => {
    expect(gigWallArea(GARDEN_WALL)).toEqual(GARDEN_WALL);
    expect(bandMaxPerRow(12)).toBeUndefined();
    expect(stageCentreY(297.6)).toBe(297.6);
    expect(aimPivot({ x: 640, y: 499 })).toEqual({ x: 640, y: 499 });
    expect(timerPoint(176, 46)).toEqual({ x: 1104, y: 46 });
    expect(pausePoint()).toEqual({ x: 1216, y: 64 });
    expect(waterBarRect(96, 648, 48)).toEqual({ x: 96, y: 648, width: 1088, height: 48 });
    expect(goalCardPoint({ x: 304, y: 576 })).toEqual({ x: 304, y: 576 });
  });

  it('follows the screen edge on a phone held sideways', () => {
    setViewWidth(1560);
    expect(timerPoint(176, 46).x).toBe(1420 - 176);
    expect(pausePoint().x).toBe(1420 - 64);
    // The water bar and the wall stay with the centred design box.
    expect(waterBarRect(96, 648, 48).x).toBe(96);
    expect(gigWallArea(GARDEN_WALL)).toEqual(GARDEN_WALL);
  });
});

describe.each([1280, 1560])('a gig upright on a %i-tall view', (height) => {
  const upright = (): void => {
    setViewSize({ width: 720, height, portrait: true });
  };

  it('stacks the plate, the timer and pause row, the wall, Granny and the water bar with nothing overlapping', () => {
    upright();
    const wall = portraitWallArea();
    const timer = timerPoint(176, 46);
    const pause = pausePoint();
    const bar = waterBarRect(WATER_BAR.margin, WATER_BAR.y, WATER_BAR.height);
    const plateBottom = view.top + PLATE_BOTTOM;
    const grannyTop = view.bottom - GRANNY_FROM_BOTTOM - GRANNY_HEIGHT / 2;
    const grannyFeet = view.bottom - GRANNY_FROM_BOTTOM + GRANNY_HEIGHT / 2;

    // The row under the plate: timer on the left, pause on the right, both on screen and apart.
    expect(timer.y - TIMER.h / 2).toBeGreaterThanOrEqual(plateBottom + 8);
    expect(pause.y - PAUSE / 2).toBeGreaterThanOrEqual(plateBottom + 8);
    expect(timer.x - TIMER.w / 2).toBeGreaterThanOrEqual(view.left + 16);
    expect(pause.x + PAUSE / 2).toBeLessThanOrEqual(view.right - 16);
    expect(pause.x - PAUSE / 2).toBeGreaterThan(timer.x + TIMER.w / 2);
    // The wall under that row, inside the screen, ending above Granny's head.
    expect(wall.y).toBeGreaterThanOrEqual(pause.y + PAUSE / 2 + 16);
    expect(wall.x).toBeGreaterThanOrEqual(view.left + 16);
    expect(wall.x + wall.width).toBeLessThanOrEqual(view.right - 16);
    expect(wall.y + wall.height).toBeLessThanOrEqual(grannyTop + 16);
    expect(wall.height).toBeGreaterThanOrEqual(height * 0.5);
    // The water bar under her feet, on screen.
    expect(bar.y).toBeGreaterThanOrEqual(grannyFeet);
    expect(bar.y + bar.height).toBeLessThanOrEqual(view.bottom - 16);
    expect(bar.x).toBeGreaterThanOrEqual(view.left + 16);
    expect(bar.x + bar.width).toBeLessThanOrEqual(view.right - 16);
  });

  it('puts the big messages and the aim pivot on the wall, and the goal plate over her head', () => {
    upright();
    const wall = portraitWallArea();
    expect(stageCentreY(297.6)).toBe(wall.y + wall.height / 2);
    expect(aimPivot({ x: 640, y: 499 })).toEqual({ x: 640, y: wall.y + wall.height });
    const goal = goalCardPoint({ x: 304, y: 576 });
    expect(goal.x).toBe(640);
    expect(goal.y).toBeLessThan(wall.y + wall.height);
    expect(goal.y).toBeGreaterThan(wall.y + wall.height / 2);
  });

  it('lays every band size out three or four across, inside the wall, with room for a finger', () => {
    upright();
    const wall = portraitWallArea();
    for (const count of [3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]) {
      const perRow = bandMaxPerRow(count);
      expect(perRow).toBe(count <= 9 ? 3 : 4);
      const { positions, cols, rows } = layoutBand(
        count,
        wall.x,
        wall.y,
        wall.width,
        wall.height,
        perRow,
      );
      expect(positions).toHaveLength(count);
      expect(cols).toBeLessThanOrEqual(4);
      for (const p of positions) {
        expect(p.x).toBeGreaterThan(wall.x);
        expect(p.x).toBeLessThan(wall.x + wall.width);
        expect(p.y).toBeGreaterThan(wall.y);
        expect(p.y).toBeLessThan(wall.y + wall.height);
      }
      // A cell is never smaller than a 44 CSS px touch target (88 logical px at the smallest phone).
      expect(Math.min(wall.width / cols, wall.height / rows)).toBeGreaterThanOrEqual(88);
    }
  });
});
