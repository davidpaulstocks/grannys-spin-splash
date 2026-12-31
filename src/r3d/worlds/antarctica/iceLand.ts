/** The ice itself: bergs cut round in facets, afloat past the shelf's edge or frozen into it, and the igloo's dome of blocks. Its own solids; a face turned away from the eye is left out. */

import type { Stage } from '../../diorama/dioramaRules';
import { BERGS, IGLOO, WARM, type Berg } from './antarctica.data';
import type { P3 } from './Cards';
import { far, lightOn, pick, tallAt, xAt, type Sink } from './iceKit';
import { swellAt } from './iceRules';

/** A thing standing on the ice, drawn farthest first, once for itself and once for its reflection. */
export interface Item {
  readonly z: number;
  readonly draw: (c: Sink, t: number) => void;
}

const SIDES = 11;

/** A berg as rings of points, every corner knocked so that no two sides are alike. */
export function bergRings(
  b: Pick<Berg, 'cut' | 'seed' | 'lean'>,
  h: number,
  r: number,
): readonly (readonly P3[])[] {
  const n = b.cut.length;
  return b.cut.map((k, i) => {
    const v = i / (n - 1);
    return [...Array(SIDES).keys()].map((j): P3 => {
      const a = ((j + (i % 2) * 0.5) / SIDES) * Math.PI * 2;
      const knock =
        1 + 0.12 * Math.sin(j * 2.3 + i * 1.7 + b.seed) + 0.09 * Math.sin(j * 4.3 - i + b.seed * 2);
      const up = v * h * (1 + 0.09 * Math.sin(j * 1.9 + b.seed) * v);
      return [
        Math.sin(a) * r * k * knock + b.lean * r * v * v,
        up,
        Math.cos(a) * r * k * knock * 0.8,
      ];
    });
  });
}

type Rgb = readonly [number, number, number];
const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
/** Shade, light: the ice is deep blue away from the sun and all but white in it. */
const ICE_SHADE: Rgb = [0.36, 0.56, 0.86];
const ICE_LIT: Rgb = [1.02, 1.02, 1.04];
const SNOW_SHADE: Rgb = [0.7, 0.8, 1.0];
const SNOW_LIT: Rgb = [1.08, 1.02, 0.98];

function berg(s: Stage, b: Berg): Item {
  const h = tallAt(s, b.h, b.z);
  const r = h * b.r;
  const rings = bergRings(b, h, r);
  const eye: P3 = [0, s.eyeY, s.d];
  const cold = far(b.z);
  const tint = (c: Rgb): Rgb => [c[0] * cold[0], c[1] * cold[1], c[2] * cold[2]];
  return {
    z: b.z,
    draw: (c, t) => {
      const w = b.afloat ? swellAt(t, b.seed) : { up: 0, roll: 0 };
      const [x, y, z] = [xAt(s, b.x, b.z), s.floorY + w.up * h, b.z * s.d];
      const p = (i: number, j: number): P3 => {
        const q = rings[i]?.[((j % SIDES) + SIDES) % SIDES] ?? [0, 0, 0];
        return [x + q[0] - w.roll * q[1], y + q[1] + w.roll * q[0], z + q[2]];
      };
      const last = rings.length - 1;
      for (let i = 0; i < last; i++)
        for (let j = 0; j < SIDES; j++) {
          // Rings are set half a side round from each other, so every side is two triangles, each with a light of its own.
          const o = i % 2;
          const tris: readonly (readonly [P3, P3, P3])[] = o
            ? [
                [p(i, j), p(i + 1, j + 1), p(i, j + 1)],
                [p(i + 1, j), p(i + 1, j + 1), p(i, j)],
              ]
            : [
                [p(i, j), p(i + 1, j), p(i, j + 1)],
                [p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)],
              ];
          for (const [k, [a, d, e]] of tris.entries()) {
            const l = lightOn(a, d, e, eye);
            if (!l.seen) continue;
            const snowy = l.up > 0.42 || i === last - 1;
            const lit = Math.min(1, l.lit * 1.25 + 0.12 * ((j * 3 + i * 5) % 4 === 0 ? 1 : 0));
            const cut: readonly [number, number] = [((j + k) % 3) / 3, (((j + k) % 3) + 1) / 3];
            c.put(snowy ? 'snow' : 'ice', [d, d, e, a], {
              rgb: tint(snowy ? mix(SNOW_SHADE, SNOW_LIT, lit) : mix(ICE_SHADE, ICE_LIT, lit)),
              cut,
            });
          }
        }
      if (lightOn(p(last, 0), p(last, 7), p(last, 4), eye).seen)
        for (let j = 1; j + 1 < SIDES; j++)
          c.put('snow', [p(last, 0), p(last, j), p(last, j + 1), p(last, 0)], {
            rgb: tint([1.04, 1.02, 1.02]),
          });
    },
  };
}

/** The igloo: courses of blocks closing in to the top, a porch with the lamp's light in it. */
function igloo(s: Stage): Item {
  const g = pick(s, IGLOO);
  const h = tallAt(s, g.h, g.z);
  const r = h * IGLOO.r;
  const at: P3 = [xAt(s, g.x, g.z), s.floorY, g.z * s.d];
  const eye: P3 = [0, s.eyeY, s.d];
  const cold = far(g.z);
  const dome = (i: number, j: number): P3 => {
    const e = (i / IGLOO.rows) * Math.PI * 0.5;
    const a = ((j + 0.5) / IGLOO.sides) * Math.PI * 2;
    return [
      at[0] + Math.sin(a) * Math.cos(e) * r,
      at[1] + Math.sin(e) * h,
      at[2] + Math.cos(a) * Math.cos(e) * r,
    ];
  };
  const q = IGLOO.porch;
  const [cx, cz] = [Math.sin(q.turn), Math.cos(q.turn)];
  const hoop = (j: number, out: number): P3 => {
    const a = (j / 6) * Math.PI;
    const side = -Math.cos(a) * q.half * h;
    return [
      at[0] + cx * (r * 0.86 + out * h) + cz * side,
      at[1] + Math.sin(a) * q.h * h,
      at[2] + cz * (r * 0.86 + out * h) - cx * side,
    ];
  };
  const face = (
    c: Sink,
    id: 'blocks' | 'snow',
    a: P3,
    b: P3,
    d: P3,
    e: P3,
    cut: readonly [number, number],
    rows: readonly [number, number],
  ): void => {
    const l = lightOn(a, d, e, eye);
    if (!l.seen) return;
    const k = Math.min(1, l.lit * 1.15);
    const col = mix([0.56, 0.7, 0.98], [1.06, 1.02, 1.0], k);
    c.put(id, [a, b, d, e], {
      rgb: [col[0] * cold[0], col[1] * cold[1], col[2] * cold[2]],
      cut,
      rows,
    });
  };
  return {
    z: g.z,
    draw: (c) => {
      for (let i = 0; i < IGLOO.rows; i++)
        for (let j = 0; j < IGLOO.sides; j++) {
          // Every other course starts half a block on.
          const u = ((j + (i % 2) * 2) % 4) / 4;
          face(
            c,
            'blocks',
            dome(i + 1, j),
            dome(i + 1, j + 1),
            dome(i, j + 1),
            dome(i, j),
            [u, u + 0.25],
            [1 - (i + 1) / IGLOO.rows, 1 - i / IGLOO.rows],
          );
        }
      for (let j = 0; j < 6; j++)
        face(
          c,
          'blocks',
          hoop(j, 0),
          hoop(j + 1, 0),
          hoop(j + 1, q.out),
          hoop(j, q.out),
          [(j % 4) / 4, (j % 4) / 4 + 0.25],
          [0.6, 0.8],
        );
      const [l, m] = [hoop(0, q.out + 0.02), hoop(6, q.out + 0.02)];
      const up = q.h * h * 1.12;
      c.put('arch', [[l[0], l[1] + up, l[2]], [m[0], m[1] + up, m[2]], m, l], {
        rgb: [1.02, 1, 1],
      });
    },
  };
}

/** Where the igloo's porch lets its light out onto the ice: x, z and how wide, px. */
export function porchLight(s: Stage): {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly rgb: typeof WARM;
} {
  const g = pick(s, IGLOO);
  const h = tallAt(s, g.h, g.z);
  const out = h * (IGLOO.r * 0.86 + IGLOO.porch.out + 0.5);
  return {
    x: xAt(s, g.x, g.z) + Math.sin(IGLOO.porch.turn) * out,
    z: g.z * s.d + Math.cos(IGLOO.porch.turn) * out,
    w: h * 0.7,
    rgb: WARM,
  };
}

/** Every berg and the igloo, for this view. */
export const landItems = (s: Stage): readonly Item[] => [
  ...pick(s, BERGS).map((b) => berg(s, b)),
  igloo(s),
];
