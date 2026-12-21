import { describe, expect, it } from 'vitest';

import {
  BLEED_AFTER_MS,
  BLEED_FULL_MS,
  BLEED_MAX_SCALE,
  BLEED_STILL_PX,
} from '../../src/scenes/restore/restore.data';
import { WASH_HOLD_GAP_MS } from '../../src/scenes/restore/wash/wash.data';
import {
  bledRadius,
  bleedScale,
  blobScale,
  easeOut,
  floodBand,
  growerRadius,
  outlineRadius,
  sweepCentres,
  trackHold,
} from '../../src/scenes/restore/wash/washRules';

describe('bleed', () => {
  it('is none until the delay and the most at the full time', () => {
    expect(bleedScale(0)).toBe(1);
    expect(bleedScale(BLEED_AFTER_MS)).toBe(1);
    expect(bleedScale(BLEED_FULL_MS)).toBeCloseTo(BLEED_MAX_SCALE);
    expect(bleedScale(BLEED_FULL_MS * 5)).toBeCloseTo(BLEED_MAX_SCALE);
    const mid = bleedScale((BLEED_AFTER_MS + BLEED_FULL_MS) / 2);
    expect(mid).toBeGreaterThan(1);
    expect(mid).toBeLessThan(BLEED_MAX_SCALE);
  });

  it('keeps a hold while landings stay near and soon, and restarts otherwise', () => {
    const a = trackHold(null, 100, 100, 0);
    const b = trackHold(a, 100 + BLEED_STILL_PX, 100, 100);
    expect(b.since).toBe(0);
    expect(b.at).toBe(100);
    expect(trackHold(b, 100 + BLEED_STILL_PX + 5, 100, 200).since).toBe(200);
    expect(trackHold(b, 100, 100, 100 + WASH_HOLD_GAP_MS + 1).since).toBe(
      100 + WASH_HOLD_GAP_MS + 1,
    );
  });

  it('widens a stamp by the held time', () => {
    let hold = trackHold(null, 0, 0, 0);
    for (let t = 50; t <= BLEED_FULL_MS; t += 50) hold = trackHold(hold, 0, 0, t);
    expect(bledRadius(40, hold)).toBeCloseTo(40 * BLEED_MAX_SCALE);
  });
});

describe('growth and size', () => {
  it('eases a bloom out to its radius', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(growerRadius(100, 0, 700)).toBe(0);
    expect(growerRadius(100, 700, 700)).toBe(100);
    expect(growerRadius(100, 350, 700)).toBeGreaterThan(50);
    expect(growerRadius(100, 10, 0)).toBe(100);
  });

  it('scales a blot picture to the radius asked', () => {
    expect(blobScale(64, 1, 64, 1)).toBe(1);
    expect(blobScale(64, 1, 64, 2)).toBe(0.5);
    expect(blobScale(32, 2, 64, 2)).toBe(0.5);
  });

  it('keeps an outline near a circle and different per variant', () => {
    for (let i = 0; i < 28; i++) {
      expect(Math.abs(outlineRadius(i, 28, 1, 0.07) - 1)).toBeLessThanOrEqual(0.07);
    }
    expect(outlineRadius(3, 28, 0, 0.07)).not.toBe(outlineRadius(3, 28, 1, 0.07));
  });
});

describe('floods', () => {
  it('finds a band of the picture whichever way the shares are given', () => {
    const band = floodBand(100, 0, 1000, 500, 0.4, 0);
    expect(band).toEqual({ left: 100, width: 1000, y0: 0, y1: 200 });
    expect(floodBand(0, 0, 10, 100, -1, 2)).toMatchObject({ y0: 0, y1: 100 });
  });

  it('lays each centre once as a sweep advances and reaches the band edge', () => {
    const band = floodBand(0, 0, 1000, 200, 0, 1);
    const seen = new Set<string>();
    let from = 0;
    for (const to of [0.1, 0.35, 0.35, 0.8, 1]) {
      for (const c of sweepCentres(band, 72, from, to)) {
        const key = `${c.x},${c.y}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
        expect(c.y).toBeLessThanOrEqual(200);
      }
      from = to;
    }
    const xs = [...seen].map((k) => Number(k.split(',')[0]));
    expect(Math.min(...xs)).toBe(0);
    expect(Math.max(...xs)).toBeGreaterThan(1000 - 72);
    const ys = [...seen].map((k) => Number(k.split(',')[1]));
    expect(Math.min(...ys)).toBe(0);
    expect(Math.max(...ys)).toBe(200);
  });
});
