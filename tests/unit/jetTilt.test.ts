import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  FLY_HOLD,
  FLY_LAND,
  flyAt,
  mapGeo,
  placePx,
  type Pt,
} from '../../src/scenes/carnival/wheel/flyRules';
import { MAX_TILT, jetTilt } from '../../src/scenes/carnival/wheel/jetTilt';
import { WHEEL_PICTURES } from '../../src/scenes/carnival/wheel/wheel.data';

describe('the way the jet leans', () => {
  it('points its nose along the route when that keeps Granny upright', () => {
    for (const h of [-1.5, -0.4, 0, 0.7, 1.8]) expect(jetTilt(h, h)).toBeCloseTo(h, 6);
  });

  it('banks to its side, never over, on the way down, and does not flip at straight down', () => {
    expect(jetTilt(Math.PI, 5)).toBeCloseTo(MAX_TILT, 6);
    expect(jetTilt(-Math.PI + 0.1, 5)).toBeCloseTo(MAX_TILT, 6);
    expect(jetTilt(Math.PI - 0.1, -5)).toBeCloseTo(-MAX_TILT, 6);
  });

  it('on every hop of both maps: nose forward, never upside down, no jump from frame to frame', () => {
    for (const wide of [false, true]) {
      const g = mapGeo(wide);
      const [w, h] = wide ? [1280, 720] : [720, 1560];
      for (const from of MAP_PLACES)
        for (const to of MAP_PLACES) {
          if (from.id === to.id) continue;
          const a = placePx(g, from.id) as Pt;
          const b = placePx(g, to.id) as Pt;
          let last: ReturnType<typeof flyAt> | null = null;
          for (let k = FLY_HOLD + 0.02; k < FLY_LAND - 0.02; k += 0.02) {
            const f = flyAt(k, g, a, b, w, h);
            expect(Math.abs(f.heading)).toBeLessThanOrEqual(MAX_TILT + 1e-9);
            if (last) {
              const dx = f.planeX - last.planeX;
              const dy = f.planeY - last.planeY;
              // At one end of a hop almost straight down it may slip a little sideways; it never flies tail first.
              const forward = dx * Math.sin(f.heading) - dy * Math.cos(f.heading);
              expect(forward / Math.hypot(dx, dy)).toBeGreaterThan(-0.35);
              expect(Math.abs(f.heading - last.heading)).toBeLessThan(0.35);
            }
            last = f;
          }
        }
    }
  });
});

describe('the old bus', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : [p];
    });

  it('is asked for by nothing in the Carnival', () => {
    for (const f of files('src/scenes/carnival'))
      expect(/sprites\/bus\/|bus_top|wheel_pointer/.test(readFileSync(f, 'utf8')), f).toBe(false);
  });

  it('is not the pointer: that is the jet, and its picture is there', () => {
    expect(WHEEL_PICTURES.pointer.path).toContain('jet_pointer');
    expect(existsSync(join('public', WHEEL_PICTURES.pointer.path))).toBe(true);
  });
});
