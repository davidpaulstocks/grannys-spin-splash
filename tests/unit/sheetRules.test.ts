import { describe, expect, it } from 'vitest';

import { SHEET } from '../../src/scenes/carnival/fuse/sheet.data';
import {
  footOut,
  nudgeToward,
  shouldUnveil,
  silhouetteFor,
} from '../../src/scenes/carnival/fuse/sheetRules';

describe('the dust sheet', () => {
  it('shows the foot only between 20 s and 21.4 s, out and back', () => {
    expect(footOut(19999)).toBe(0);
    expect(footOut(SHEET.footAtMs + SHEET.footMs / 2)).toBe(1);
    expect(footOut(SHEET.footAtMs + SHEET.footMs + 1)).toBe(0);
  });

  it('comes off once, at its time', () => {
    expect(shouldUnveil(SHEET.unveilAtMs - 1, false)).toBe(false);
    expect(shouldUnveil(SHEET.unveilAtMs, false)).toBe(true);
    expect(shouldUnveil(SHEET.unveilAtMs + 5000, true)).toBe(false);
  });

  it('takes its silhouettes in turn, never the same twice running', () => {
    const seq = Array.from({ length: 7 }, (_, i) => silhouetteFor(i));
    expect(seq).toEqual([0, 1, 2, 0, 1, 2, 0]);
  });

  it('leans toward a near shot, by at most the cap, and ignores a far one', () => {
    const n = nudgeToward(100, 0);
    expect(n.x).toBeGreaterThan(0);
    expect(Math.hypot(n.x, n.y)).toBeLessThanOrEqual(SHEET.nudgePx);
    expect(nudgeToward(SHEET.nearPx + 1, 0)).toEqual({ x: 0, y: 0 });
  });
});
