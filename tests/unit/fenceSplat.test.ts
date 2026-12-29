/** The fence splat: who earns one, how many there are, and how it dries. */
import { describe, expect, it } from 'vitest';

import { FENCE_SPLAT } from '../../src/scenes/carnival/depthfire/fenceSplat.data';
import {
  SPLAT_LIFE_MS,
  dripShare,
  dripsFor,
  fenceSplatOn,
  slotFor,
  splatCap,
  splatEarned,
  splatLook,
} from '../../src/scenes/carnival/depthfire/fenceSplatRules';

describe('the fence splat', () => {
  it('is switched off by ?splat=0 where test links work', () => {
    expect(fenceSplatOn('', true, true)).toBe(true);
    expect(fenceSplatOn('?splat=0', true, true)).toBe(false);
    expect(fenceSplatOn('?splat=0', false, true)).toBe(true);
    expect(fenceSplatOn('', false, false)).toBe(false);
  });

  it('is a full pull on the back line, never a tap or a short one', () => {
    expect(splatEarned(1, 1)).toBe(true);
    expect(splatEarned(null, 1)).toBe(false);
    expect(splatEarned(0.6, 1)).toBe(false);
    expect(splatEarned(1, 0.5)).toBe(false);
  });

  it('six at most, fewer and lighter on a slow phone, and the oldest gives way', () => {
    expect(splatCap(false)).toBeLessThanOrEqual(6);
    expect(splatCap(true)).toBeLessThan(splatCap(false));
    expect(dripsFor(true)).toBeLessThan(dripsFor(false));
    expect(slotFor([100, null, 50])).toBe(1);
    expect(slotFor([100, 900, 50])).toBe(1);
  });

  it('is slapped on, stands for some seconds, then fades to nothing', () => {
    expect(splatLook(0)?.scale).toBeLessThan(0.5);
    expect(splatLook(FENCE_SPLAT.popMs)?.scale).toBeCloseTo(1);
    expect(splatLook(3000)?.alpha).toBeCloseTo(FENCE_SPLAT.alpha);
    expect(splatLook(SPLAT_LIFE_MS - 100)?.alpha).toBeLessThan(0.1);
    expect(splatLook(SPLAT_LIFE_MS)).toBeNull();
    expect(SPLAT_LIFE_MS).toBeGreaterThan(3000);
    expect(SPLAT_LIFE_MS).toBeLessThan(6000);
  });

  it('water runs down, one run after another, and never back up', () => {
    expect(dripShare(0, 0)).toBe(0);
    expect(dripShare(600, 0)).toBeGreaterThan(dripShare(600, 3));
    for (let ms = 0; ms < 4000; ms += 100)
      expect(dripShare(ms + 100, 2)).toBeGreaterThanOrEqual(dripShare(ms, 2));
    expect(dripShare(4000, 4)).toBe(1);
  });
});
