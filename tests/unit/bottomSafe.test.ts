import { describe, expect, it } from 'vitest';

import { BOTTOM_SAFE } from '../../src/scenes/carnival/bottomsafe/bottomSafe.data';
import {
  bandPxFor,
  edgeLimits,
  liftFor,
  safePull,
} from '../../src/scenes/carnival/bottomsafe/bottomSafeRules';
import { pullLimits } from '../../src/scenes/carnival/controls/pullMap';
import { pullFrom } from '../../src/scenes/carnival/controls/slingRules';
import { viewSizeFor } from '../../src/utils/view';

/** Phones from 360x640 to 430x932 upright, and an upright tablet (CSS px). */
const WINDOWS: readonly [number, number][] = [
  [360, 640],
  [375, 667],
  [390, 844],
  [414, 896],
  [430, 932],
  [768, 1024],
];

describe('bottom gesture-safe band', () => {
  it('is only there on a touch device, upright or with an inset, and never with the switch off', () => {
    const base = { on: true, touch: true, portrait: true, insetPx: 0 };
    expect(bandPxFor(base)).toBe(BOTTOM_SAFE.uprightPx);
    expect(bandPxFor({ ...base, touch: false })).toBe(0);
    expect(bandPxFor({ ...base, on: false })).toBe(0);
    expect(bandPxFor({ ...base, portrait: false })).toBe(0);
    expect(bandPxFor({ ...base, portrait: false, insetPx: 30 })).toBe(30 + BOTTOM_SAFE.insetPadPx);
    expect(bandPxFor({ ...base, insetPx: 80 })).toBe(80 + BOTTOM_SAFE.insetPadPx);
    expect(liftFor(64, true)).toBe(64 * BOTTOM_SAFE.liftShare);
    expect(liftFor(64, false)).toBe(0);
  });

  it('changes nothing with no band', () => {
    const limits = pullLimits(720, 1280);
    const a = { x: 300, y: 900 };
    const p = { x: 320, y: 1200 };
    expect(safePull(a, p, limits, null)).toEqual({ anchor: a, pt: p, limits });
  });

  for (const [w, h] of WINDOWS) {
    it(`never needs a finger in the band for a full pull at ${w}x${h}`, () => {
      const v = viewSizeFor(w, h, true);
      const top = (720 - v.height) / 2;
      const bottom = top + v.height;
      const bandTop = bottom - BOTTOM_SAFE.uprightPx;
      const limits = pullLimits(v.width, v.height);
      for (let ay = top + 20; ay <= bottom; ay += 13) {
        const anchor = { x: 360, y: ay };
        const low = ay > bandTop - BOTTOM_SAFE.minRoomPx;
        // Straight back, full power: at the band's top for a press above it; for a press already too
        // low (it went down near or in the band), after only the shortest room's travel from it.
        const fy = low ? ay + BOTTOM_SAFE.minRoomPx : bandTop;
        const s = safePull(anchor, { x: 360, y: fy }, limits, bandTop);
        expect(pullFrom(s.anchor, s.pt, false, s.limits).power).toBeCloseTo(1, 6);
        if (!low) expect(fy).toBeLessThanOrEqual(bandTop);
        // A finger dragged on into the band pulls no harder (and no differently) than at its top.
        if (ay < bandTop - BOTTOM_SAFE.minRoomPx) {
          const atTop = safePull(anchor, { x: 380, y: bandTop }, limits, bandTop);
          const deep = safePull(anchor, { x: 380, y: bottom + 40 }, limits, bandTop);
          const a = pullFrom(atTop.anchor, atTop.pt, false, atTop.limits);
          const b = pullFrom(deep.anchor, deep.pt, false, deep.limits);
          expect(b.power).toBeCloseTo(a.power, 6);
          expect(b.angle).toBeCloseTo(a.angle, 6);
        }
        // A press left where it went down is never a pull, however low it landed.
        const still = safePull(anchor, anchor, limits, bandTop);
        expect(pullFrom(still.anchor, still.pt, false, still.limits).active).toBe(false);
      }
    });
  }

  it('keeps the full pull as it was for a press with room above the band', () => {
    const limits = pullLimits(720, 1280);
    const s = safePull({ x: 360, y: 500 }, { x: 360, y: 600 }, limits, 1150);
    expect(s.limits).toEqual(limits);
  });
  it('lets a mouse reach the full pull at 1280x720, where the press has little room under it', () => {
    const limits = pullLimits(1280, 720);
    const near = edgeLimits(600, 720, limits);
    expect(near.fullPx).toBe(Math.min(limits.fullPx, 720 - BOTTOM_SAFE.edgePadPx - 600));
    expect(near.minPx).toBeLessThan(near.fullPx / 2);
    expect(edgeLimits(100, 720, limits)).toBe(limits);
    expect(edgeLimits(715, 720, limits).fullPx).toBe(BOTTOM_SAFE.shortestFullPx);
  });
});
