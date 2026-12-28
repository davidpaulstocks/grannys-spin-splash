import { afterEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import {
  BODY,
  FULL_PARTS,
  LAYERS,
  LIGHT_PARTS,
  SHADOW,
  SIZE,
  TUMBLE,
} from '../../src/scenes/carnival/depth/depth.data';
import {
  depthAlive,
  depthArm,
  depthParts,
  resetDepthArm,
} from '../../src/scenes/carnival/depth/depthArm';
import {
  bodyLook,
  dealDepth,
  floorShadow,
  leanFor,
  nearness,
  resolveDepthArm,
  sizeAt,
  slideAt,
  spareScale,
  tumbleWidth,
} from '../../src/scenes/carnival/depth/depthRules';
import { tripLightFx } from '../../src/systems/lightFx';

const field = { top: 100, bottom: 600 };

afterEach(() => {
  resetDepthArm();
  tripLightFx(false);
  measure.mockClear();
  window.history.replaceState({}, '', '/');
});

describe('the depth arm', () => {
  it('is dealt half and half', () => {
    expect(dealDepth(() => 0.49)).toBe('on');
    expect(dealDepth(() => 0.5)).toBe('off');
  });
  it('obeys the kill switch first, then a link', () => {
    expect(resolveDepthArm(false, 'on', () => 'on')).toBe('off');
    expect(resolveDepthArm(true, 'on', () => 'off')).toBe('on');
    expect(resolveDepthArm(true, 'off', () => 'on')).toBe('off');
    expect(resolveDepthArm(true, undefined, () => 'on')).toBe('on');
  });
  it('is dealt once a session and can be forced by a link', () => {
    window.history.replaceState({}, '', '/?arm=depth:on');
    expect(depthArm()).toBe('on');
    window.history.replaceState({}, '', '/?arm=depth:off');
    expect(depthArm()).toBe('on');
  });
  it('draws only the cheap parts on a slowed device, unless a link asks for all', () => {
    expect(depthParts()).toEqual(FULL_PARTS);
    tripLightFx();
    expect(depthParts()).toEqual(LIGHT_PARTS);
    window.history.replaceState({}, '', '/?depthfull=1');
    expect(depthParts()).toEqual(FULL_PARTS);
  });
  it('sends each survival mark once', () => {
    depthAlive('on', 30);
    depthAlive('on', 30);
    expect(measure.mock.calls).toEqual([['depth-on', 'alive-30', 'start']]);
  });
});

describe('the looks', () => {
  it('draws a creature smaller far up and larger near', () => {
    expect(sizeAt(100, field)).toBeCloseTo(SIZE.far);
    expect(sizeAt(600, field)).toBeCloseTo(SIZE.near);
    expect(nearness(-900, field)).toBe(0);
    expect(nearness(9000, field)).toBe(1);
  });
  it('keeps the area of a stretched body and leans within its limit', () => {
    for (const v of [-2000, 0, 300, 2000]) {
      const b = bodyLook(v, v, 1.3, 0.2);
      expect(b.sx * b.sy).toBeCloseTo(1);
      expect(Math.abs(b.rot)).toBeLessThanOrEqual(BODY.lean);
    }
  });
  it('never turns a hit body so far that it looks like a card', () => {
    for (let t = 0; t < 2; t += 0.01)
      expect(tumbleWidth(t)).toBeGreaterThanOrEqual(TUMBLE.thinnest);
    expect(tumbleWidth(0)).toBe(1);
  });
  it('shrinks and fades the floor shadow with height', () => {
    const high = floorShadow(120, 100, field);
    const low = floorShadow(590, 100, field);
    expect(high.width).toBeLessThan(low.width);
    expect(high.alpha).toBeLessThan(low.alpha);
    expect(high.y).toBe(field.bottom + SHADOW.floorBelow);
  });
});

describe('the backdrop', () => {
  it('leans within a whole lean', () => {
    for (let s = 0; s < 40; s += 0.7) {
      const l = leanFor(5, -5, s);
      expect(Math.abs(l.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(l.y)).toBeLessThanOrEqual(1);
    }
  });
  it('slides without a break where the wall meets the floor, near against far', () => {
    const lean = { x: 1, y: 1 };
    expect(slideAt(0, 0.6, lean).x).toBeCloseTo(LAYERS.far.x);
    expect(slideAt(0.6, 0.6, lean).x).toBeCloseTo(slideAt(0.6001, 0.6, lean).x, 1);
    expect(Math.sign(slideAt(1, 0.6, lean).x)).toBe(-Math.sign(slideAt(0, 0.6, lean).x));
  });
  it('always has picture to spare for the furthest slide', () => {
    const k = spareScale(720, 1560, 720, 1560);
    const reach = Math.max(LAYERS.far.x, Math.abs(LAYERS.near.x));
    expect((720 * k - 720) / 2).toBeGreaterThanOrEqual(reach - 1e-9);
    expect(spareScale(2000, 3000, 720, 1560)).toBe(1);
  });
});
