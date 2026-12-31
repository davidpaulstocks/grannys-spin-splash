import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  FLY_HOLD,
  FLY_LAND,
  clampCam,
  flyAt,
  flyScales,
  mapGeo,
  overviewOf,
  panelsFor,
  placePx,
} from '../../src/scenes/carnival/wheel/flyRules';

describe('the aeroplane fly-over rules', () => {
  for (const wide of [false, true]) {
    const g = mapGeo(wide);
    const w = wide ? 1280 : 720;
    const h = wide ? 720 : 1557;
    const ids = MAP_PLACES.map((p) => p.id);

    it(`finds every place on the ${wide ? 'wide' : 'tall'} map and lays the panels end to end`, () => {
      for (const id of ids) expect(placePx(g, id)).not.toBeNull();
      expect(placePx(g, 'nowhere')).toBeNull();
      const last = g.panels[g.panels.length - 1];
      expect((last?.from ?? 0) + (last?.len ?? 0)).toBe(wide ? g.w : g.h);
    });

    it(`starts on the first place, ends zoomed on the destination, from any place to any other (${wide ? 'wide' : 'tall'})`, () => {
      for (let i = 0; i < ids.length; i += 3)
        for (let j = 0; j < ids.length; j += 4) {
          const a = placePx(g, ids[i] as string) as { x: number; y: number };
          const b = placePx(g, ids[j] as string) as { x: number; y: number };
          const f0 = flyAt(0, g, a, b, w, h);
          const f1 = flyAt(1, g, a, b, w, h);
          expect(Math.hypot(f0.planeX - a.x, f0.planeY - a.y)).toBeLessThan(1);
          const e = flyScales(g, w, h).end;
          const want = clampCam(g, b, e, w, h);
          expect(Math.hypot(f1.camX - want.x, f1.camY - want.y)).toBeLessThan(1);
          expect(f1.scale).toBeCloseTo(flyScales(g, w, h).end, 3);
          expect(f1.flash).toBeCloseTo(1);
          for (let k = 0; k <= 1; k += 0.05) {
            const f = flyAt(k, g, a, b, w, h);
            expect(Number.isFinite(f.camX + f.camY + f.scale + f.heading)).toBe(true);
          }
        }
    });

    it(`never shows past the painting's short side at any altitude (${wide ? 'wide' : 'tall'})`, () => {
      const s = flyScales(g, w, h);
      const span = wide ? h / s.high : w / s.high;
      expect(span).toBeLessThanOrEqual((wide ? g.h : g.w) + 1);
      expect(s.end).toBeGreaterThan(s.high);
    });
  }

  it('asks first for the destination panel, then the start panel, then those between', () => {
    const g = mapGeo(false);
    const a = placePx(g, 'garden') as { x: number; y: number };
    const b = placePx(g, 'space') as { x: number; y: number };
    const need = panelsFor(g, a, b, 0);
    expect(need[0]).toBe(0);
    expect(need[1]).toBe(3);
    expect(new Set(need).size).toBe(need.length);
    expect(panelsFor(g, a, a, 0)).toEqual([3]);
  });

  it('looks first, then flies, then dives: the plane is fastest mid-flight and the scale only grows from the look on', () => {
    const g = mapGeo(false);
    const a = placePx(g, 'garden') as { x: number; y: number };
    const b = placePx(g, 'sea') as { x: number; y: number };
    const speed = (k: number): number => {
      const p = flyAt(k, g, a, b, 720, 1557);
      const q = flyAt(k + 0.01, g, a, b, 720, 1557);
      return Math.hypot(q.planeX - p.planeX, q.planeY - p.planeY);
    };
    expect(speed(FLY_HOLD / 2)).toBe(0);
    expect(speed((FLY_HOLD + FLY_LAND) / 2)).toBeGreaterThan(speed(FLY_HOLD + 0.02) * 1.5);
    let prev = flyAt(FLY_HOLD, g, a, b, 720, 1557).scale;
    for (let k = FLY_HOLD + 0.02; k <= 1; k += 0.02) {
      const s = flyAt(k, g, a, b, 720, 1557).scale;
      expect(s).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = s;
    }
  });

  it('keeps the plane on the screen for the whole flight, between any two places, either way up', () => {
    for (const [w, h] of [[720, 1560], [1280, 720], [1040, 1280]] as const) {
      const g = mapGeo(w > h);
      for (const from of g.places) {
        for (const to of g.places) {
          if (from.id === to.id) continue;
          const a = placePx(g, from.id) as { x: number; y: number };
          const b = placePx(g, to.id) as { x: number; y: number };
          for (let k = 0; k <= 0.92; k += 0.02) {
            const f = flyAt(k, g, a, b, w, h);
            const x = Math.abs((f.planeX - f.camX) * f.scale) / (w / 2);
            const y = Math.abs((f.planeY - f.camY) * f.scale) / (h / 2);
            expect(Math.max(x, y), `${from.id} to ${to.id} at ${k.toFixed(2)}`).toBeLessThan(0.9);
          }
        }
      }
    }
  });

  it('the look shows both ends of the hop, with the whole route laid before the jet leaves', () => {
    for (const [w, h] of [[720, 1560], [1280, 720], [1040, 1280]] as const) {
      const g = mapGeo(w > h);
      for (const to of g.places) {
        if (to.id === 'garden') continue;
        const a = placePx(g, 'garden') as { x: number; y: number };
        const b = placePx(g, to.id) as { x: number; y: number };
        const f = flyAt(FLY_HOLD - 0.01, g, a, b, w, h);
        expect(f.route).toBe(1);
        expect(f.trail).toBe(0);
        expect(f.plate).toBe(1);
        for (const p of [a, b]) {
          expect(Math.abs((p.x - f.camX) * f.scale), to.id).toBeLessThan(w * 0.47);
          expect(Math.abs((p.y - f.camY) * f.scale), to.id).toBeLessThan(h * 0.47);
        }
        expect(overviewOf(g, a, b, w, h).scale).toBeGreaterThan(0.1);
      }
    }
  });

  it('does not snap the nose round as the plane arrives', () => {
    const g = mapGeo(false);
    const a = placePx(g, 'garden') as { x: number; y: number };
    const b = placePx(g, 'sea') as { x: number; y: number };
    const before = flyAt(FLY_LAND - 0.02, g, a, b, 720, 1560).heading;
    const after = flyAt(FLY_LAND + 0.02, g, a, b, 720, 1560).heading;
    expect(Math.abs(after - before)).toBeLessThan(0.1);
  });
});
