import { afterEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import {
  BODY,
  DEPTH_REPORTED,
  FULL_PARTS,
  LAYERS,
  LIGHT_PARTS,
  FLOORED,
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
  leanFor,
  nearness,
  resolveDepthArm,
  sizeAt,
  slideAt,
  spareScale,
  tumbleWidth,
} from '../../src/scenes/carnival/depth/depthRules';
import { contactShadow, haloFor, hasFloor } from '../../src/scenes/carnival/depth/shadowRules';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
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
    // Silent while the dealt 3D game forces this arm on (DEPTH_REPORTED, the name budget).
    depthAlive('on', 60);
    depthAlive('on', 60);
    expect(measure.mock.calls).toEqual(DEPTH_REPORTED ? [['depth-on', 'alive-60', 'start']] : []);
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
});

describe('the shadows', () => {
  const sizes = [74, 120, 200, 520];
  it('keep close to the body, down and right of it', () => {
    for (const size of sizes) {
      const h = haloFor(350, size, field);
      expect(h.dx).toBeGreaterThan(0);
      expect(h.dy).toBeGreaterThan(0);
      expect(Math.hypot(h.dx, h.dy)).toBeLessThanOrEqual(SHADOW.haloOffset.max * 1.25);
      expect(Math.hypot(h.dx, h.dy)).toBeLessThan(size * 0.12);
      expect(h.alpha).toBeCloseTo(SHADOW.haloAlpha);
    }
  });
  it('give a boss a darker one, still close', () => {
    const b = haloFor(300, 374, field, true);
    expect(b.alpha).toBeGreaterThan(SHADOW.haloAlpha);
    expect(Math.hypot(b.dx, b.dy)).toBeLessThan(374 * 0.12);
  });
  it('are not drawn in the sky or in the band of the blaster', () => {
    expect(haloFor(field.top, 120, field).alpha).toBe(0);
    expect(haloFor(field.bottom, 120, field).alpha).toBe(0);
    expect(haloFor(field.bottom + 200, 120, field).alpha).toBe(0);
    expect(contactShadow(field.bottom + 1, 120, field)).toBeNull();
  });
  it('touch the feet only of a body on the floor, and are gone half a body above it', () => {
    for (const size of sizes) {
      const down = contactShadow(field.bottom - size / 2, size, field);
      expect(down?.alpha).toBeCloseTo(SHADOW.contact.alpha);
      expect(contactShadow(field.bottom - size, size, field)).toBeNull();
      for (let y = field.top; y <= field.bottom; y += 5) {
        const c = contactShadow(y, size, field);
        if (!c) continue;
        expect(c.y + c.height / 2).toBeLessThanOrEqual(field.bottom);
        expect(c.y - y).toBeLessThanOrEqual(size);
      }
    }
  });
  it('fall on a floor only where one is painted at the play line', () => {
    expect(hasFloor('stadium', true)).toBe(false);
    expect(hasFloor('bowling', true)).toBe(true);
    const ids: string[] = WORLD_DEFS.map((w) => w.id);
    for (const id of [...FLOORED.tall, ...FLOORED.wide]) expect(ids).toContain(id);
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
