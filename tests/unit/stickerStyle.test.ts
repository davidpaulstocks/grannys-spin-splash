import { describe, expect, it } from 'vitest';

import {
  archOutline,
  burstOutline,
  chordAt,
  circleOutline,
  gradientSteps,
  heartOutline,
  mixColour,
  shineSweep,
  slabOutline,
  type Pt,
} from '../../src/ui/sticker/stickerShapes';

const extent = (pts: Pt[]): { w: number; h: number } => {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

describe('the sticker style shapes', () => {
  it('grow evenly all round (face, die-cut border, slab from one outline)', () => {
    for (const o of [
      circleOutline(50),
      slabOutline(120, 60, [24, 24, 6, 24]),
      archOutline(50, 36),
      burstOutline(44, 12, 7),
      heartOutline(34),
    ]) {
      const a = extent(o(0));
      const b = extent(o(10));
      expect(b.w - a.w).toBeCloseTo(20, -0.5);
      expect(b.h - a.h).toBeGreaterThan(15);
    }
  });

  it('give a slab its size, and never invert its corners when shrunk', () => {
    const e = extent(slabOutline(120, 60, [24, 24, 6, 24])(0));
    expect(e.w).toBeCloseTo(120, 0);
    expect(e.h).toBeCloseTo(60, 0);
    const shrunk = extent(slabOutline(120, 60, [24, 24, 6, 24])(-20));
    expect(shrunk.w).toBeGreaterThan(0);
    expect(shrunk.h).toBeGreaterThan(0);
  });

  it('keep the shine inside the badge and bright only mid-sweep', () => {
    expect(chordAt(50, 0)).toBe(100);
    expect(chordAt(50, 50)).toBe(0);
    expect(chordAt(50, 30)).toBeCloseTo(80, 5);
    expect(shineSweep(0, 40).alpha).toBeCloseTo(0, 5);
    expect(shineSweep(0.5, 40)).toEqual({ d: 0, len: 80, alpha: 1 });
    expect(shineSweep(1, 40).len).toBe(0);
  });

  it('airbrush from the edge colour to the light, the bands shrinking and drifting toward the light', () => {
    const s = gradientSteps(0x000000, 0xffffff, 5);
    expect(s[0]).toEqual({ colour: 0x000000, shrink: 0, drift: 0 });
    expect(s[4]?.colour).toBe(0xffffff);
    for (let i = 1; i < s.length; i++) {
      expect(s[i]?.shrink ?? 0).toBeGreaterThan(s[i - 1]?.shrink ?? 1);
      expect(s[i]?.drift ?? 0).toBeGreaterThan(s[i - 1]?.drift ?? 1);
    }
    expect(mixColour(0x000000, 0xffffff, 0.5)).toBe(0x808080);
  });
});
