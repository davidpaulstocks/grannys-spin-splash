/** The reef: rocks cut round in facets with coral growing on them, the things lying about, and the kelp that sways between. Put down farthest first. */

import type { Stage } from '../../diorama/dioramaRules';
import { shapeOf, type Cards, type P3 } from './Cards';
import { KELP, ROCKS, THINGS_TALL, THINGS_WIDE, type Rock, type SeaProp, type Stalk } from './sea.data';
import { deep, pick, ribbon, tallAt, xAt } from './seaKit';
import { kelpBend } from './seaRules';

export interface Item {
  readonly z: number;
  readonly draw: (c: Cards, t: number) => void;
}

const SIDES = 12;
/** Where the light comes from: the surface, a little to the left. */
const LIGHT = [-0.34, 0.8, 0.5] as const;

/** A rock as rings of points, wobbling a little so no two sides are alike. */
export function rockRings(cut: readonly number[], h: number, r: number, seed: number): readonly (readonly P3[])[] {
  const n = cut.length;
  return cut.map((k, i) =>
    [...Array(SIDES).keys()].map((j): P3 => {
      const a = (j / SIDES) * Math.PI * 2;
      const bump = 1 + 0.13 * Math.sin(j * 2.3 + i * 1.9 + seed) + 0.08 * Math.sin(j * 4.1 + seed * 2);
      return [Math.sin(a) * r * k * bump, (i / (n - 1)) * h * (1 + 0.05 * Math.sin(j * 1.7 + seed)), Math.cos(a) * r * k * bump * 0.8];
    }),
  );
}

function facets(c: Cards, eye: P3, at: P3, rings: readonly (readonly P3[])[], z: number): void {
  const p = (i: number, j: number): P3 => {
    const q = rings[i]?.[j % SIDES] ?? [0, 0, 0];
    return [at[0] + q[0], at[1] + q[1], at[2] + q[2]];
  };
  for (let i = 0; i + 1 < rings.length; i++)
    for (let j = 0; j < SIDES; j++) {
      const [a, b, d, e] = [p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), p(i, j)];
      const [ux, uy, uz] = [b[0] - e[0], b[1] - e[1], b[2] - e[2]];
      const [vx, vy, vz] = [a[0] - d[0], a[1] - d[1], a[2] - d[2]];
      const m = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const l = Math.hypot(m[0] ?? 0, m[1] ?? 0, m[2] ?? 0) || 1;
      const [nx, ny, nz] = m.map((v) => v / l) as [number, number, number];
      // Only what faces the eye: nothing here hides one side behind another.
      if (nx * (eye[0] - e[0]) + ny * (eye[1] - e[1]) + nz * (eye[2] - e[2]) <= 0) continue;
      const lit = 0.5 + 0.72 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      // Ledges and tops wear a pink crust; the steep sides are bare stone.
      c.put(ny > 0.42 ? 'crust' : 'rock', [a, b, d, e], { rgb: deep(z, lit), cut: [(j % 3) / 3, ((j % 3) + 1) / 3] });
    }
  const top = rings.length - 1;
  for (let j = 1; j + 2 < SIDES + 1; j += 2) c.put('crust', [p(top, 0), p(top, j), p(top, j + 1), p(top, j + 2)], { rgb: deep(z, 1.1) });
}

function rock(s: Stage, r: Rock, seed: number): Item[] {
  const h = tallAt(s, r.h, r.z);
  const rad = h * r.r;
  const at: P3 = [xAt(s, r.x, r.z), s.floorY - h * 0.02, r.z * s.d];
  const rings = rockRings(r.cut, h, rad, seed);
  const span = r.cut.length - 1;
  const wide = (v: number): number => {
    const i = Math.min(span - 1, Math.floor(v * span));
    const f = v * span - i;
    return rad * ((r.cut[i] ?? 0) * (1 - f) + (r.cut[i + 1] ?? 0) * f);
  };
  const body: Item = { z: r.z, draw: (c) => facets(c, [0, s.eyeY, s.d], at, rings, r.z) };
  const grown = [...r.grows]
    .sort((a, b) => b.v - a.v)
    .map((g, i): Item => {
      const w = wide(g.v);
      const x = at[0] + g.u * w;
      const y = at[1] + g.v * h - g.h * h * 0.06;
      const front = at[2] + Math.sqrt(Math.max(0, 1 - g.u * g.u)) * w * 0.8 * (g.v > 0.85 ? 0.2 : 1);
      const lit = deep(r.z, 1.04);
      return {
        z: r.z + 0.0001 * (i + 1),
        draw: (c, t) => c.stand(g.prop, x, y, front, g.h * h, { rgb: lit, ...(g.flip ? { flip: true } : {}) }, 0.03 * Math.sin(t * 0.8 + i * 1.7 + seed)),
      };
    });
  return [body, ...grown];
}

function stalk(s: Stage, k: Stalk, i: number): Item {
  const h = tallAt(s, k.h, k.z);
  const x = xAt(s, k.x, k.z);
  const half = h * shapeOf(k.prop as SeaProp) * 0.5;
  const parts = KELP.parts;
  return {
    z: k.z,
    draw: (c, t) => {
      const pts = [...Array(parts + 1).keys()].map((j): P3 => {
        const q = j / parts;
        return [x + kelpBend(q, t, i * 1.9) * h * 1.5, s.floorY + q * h, k.z * s.d];
      });
      ribbon(c, k.prop, pts, () => half, deep(k.z), i % 2 === 1);
    },
  };
}

/** Everything standing on the sea bed for this view, farthest first. */
export function reefItems(s: Stage, low: boolean): readonly Item[] {
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => !p.flat && !(low && p.extra))
    .map((p, i): Item => ({
      z: p.z,
      draw: (c, t) =>
        c.stand(p.prop, xAt(s, p.x, p.z), s.floorY, p.z * s.d, tallAt(s, p.h, p.z), { rgb: deep(p.z), ...(p.flip ? { flip: true } : {}) }, (p.sway ?? 0) * 0.05 * Math.sin(t * 0.9 + i * 2.1)),
    }));
  const rocks = pick(s, ROCKS).flatMap((r, i) => rock(s, r, i * 1.3 + 0.7));
  const kelp = pick(s, KELP).map((k, i) => stalk(s, k, i));
  return [...rocks, ...kelp, ...things].sort((a, b) => a.z - b.z);
}
