import { describe, expect, it } from 'vitest';

import {
  TASTE_CATCH_RADIUS,
  TASTE_DRIFT_MS,
  TASTE_HOLD_MS,
  TASTE_MIN_LEFT_MS,
  tasteCaught,
  tastePoint,
  tasteShouldLaunch,
} from '../../src/scenes/game/blasterTasteRules';

const area = { x: 100, y: 200, width: 800, height: 300 };

describe('a taste of the next blaster', () => {
  it('sets off part-way through a gig, never at the start', () => {
    expect(tasteShouldLaunch(0, 20000, 20000)).toBe(false);
    expect(tasteShouldLaunch(6000, 20000, 14000)).toBe(true);
  });

  it('does not set off when too little of the gig is left', () => {
    expect(tasteShouldLaunch(12000, 20000, TASTE_MIN_LEFT_MS - 1)).toBe(false);
  });

  it('leaves room for the whole hold before the whistle', () => {
    expect(TASTE_MIN_LEFT_MS).toBeGreaterThan(TASTE_HOLD_MS);
  });

  it('drifts from left of the wall to right of it through its middle, then is gone', () => {
    const start = tastePoint(area, 0);
    const end = tastePoint(area, TASTE_DRIFT_MS);
    expect(start?.x).toBeLessThan(area.x);
    expect(end?.x).toBeGreaterThan(area.x + area.width);
    const mid = tastePoint(area, TASTE_DRIFT_MS / 2);
    expect(mid?.y).toBeGreaterThan(area.y);
    expect(mid?.y).toBeLessThan(area.y + area.height);
    expect(tastePoint(area, TASTE_DRIFT_MS + 1)).toBeNull();
  });

  it('is caught by a hand near it, not by one across the wall', () => {
    const at = { x: 500, y: 350 };
    expect(tasteCaught(at, { x: 500 + TASTE_CATCH_RADIUS - 1, y: 350 })).toBe(true);
    expect(tasteCaught(at, { x: 500 + TASTE_CATCH_RADIUS + 1, y: 350 })).toBe(false);
  });
});
