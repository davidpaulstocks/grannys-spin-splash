/** What the light does in Antarctica: the aurora's curtains over the sea, the glints on the water, the sheens and the glitter on the ice, warm light from the doors. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { AURORA, GLITTER, SEA, SHEENS, SHELF, WARM } from './antarctica.data';
import type { Cards, P3 } from './Cards';
import { hutAt } from './iceCamp';
import { lying, pick, reach, stand, tallAt, xAt } from './iceKit';
import { porchLight } from './iceLand';
import { fold, glintAt, lampAt, rayAt } from './iceRules';

/** The horizon's height at depth `z`, px: the sea's far line as the eye sees it. */
const horizonAt = (s: Stage, z: number): number =>
  s.eyeY + ((s.floorY - s.eyeY) * seenAt(SEA.far)) / seenAt(z);

/** The curtains: pieces side by side, each with its own fold and brightness, one over the other. */
export function drawAurora(c: Cards, s: Stage, t: number, low: boolean): void {
  const z = AURORA.z;
  const half = reach(s, z);
  const n = low ? AURORA.low : AURORA.parts;
  const foot = horizonAt(s, z);
  for (const q of AURORA.curtains) {
    const h = tallAt(s, pick(s, q.h), z);
    const base = foot + tallAt(s, q.y, z) * (s.tall ? 0.45 : 1.5);
    const at = (
      i: number,
    ): { readonly x: number; readonly y: number; readonly top: number; readonly a: number } => {
      const u = i / n;
      return {
        x: -half + 2 * half * u,
        y: base + fold(u, t, q.pace, q.at) * h,
        top: h * (0.86 + 0.2 * Math.sin(u * 9 + q.at + t * q.pace)),
        a: rayAt(u, t, q.pace, q.at),
      };
    };
    for (let i = 0; i < n; i++) {
      const [l, r] = [at(i), at(i + 1)];
      const a = (q.a * (l.a + r.a)) / 2;
      const cut = i % 4;
      c.put(
        'aurora',
        [
          [l.x, l.y + l.top, z * s.d],
          [r.x, r.y + r.top, z * s.d],
          [r.x, r.y, z * s.d],
          [l.x, l.y, z * s.d],
        ],
        { rgb: q.rgb, cut: [cut / 4, (cut + 1) / 4], a },
      );
    }
  }
}

/** Light sliding on the sea, and the pale lip where the shelf ends. */
export function drawSea(c: Cards, s: Stage, t: number): void {
  const parts = 6;
  for (const [z0, z1, a, dir] of [
    [-4.4, -2.9, 0.5, 1],
    [-3.0, SHELF.edge - 0.06, 0.62, -1],
  ] as const) {
    const go = (((t * SEA.slide * dir) % 1) + 1) % 1;
    for (let i = -1; i <= parts; i++) {
      const [u0, u1] = [(i + go) / parts, (i + 1 + go) / parts];
      const x = (u: number, z: number): number => (u * 2 - 1) * reach(s, z);
      c.put(
        'water',
        [
          [x(u0, z0), s.floorY, z0 * s.d],
          [x(u1, z0), s.floorY, z0 * s.d],
          [x(u1, z1), s.floorY, z1 * s.d],
          [x(u0, z1), s.floorY, z1 * s.d],
        ],
        { a },
      );
    }
  }
  const z = SHELF.edge * s.d;
  const w = reach(s, SHELF.edge);
  const n = 8;
  const y = (i: number): number =>
    s.floorY + tallAt(s, 0.0035 + 0.0025 * Math.sin(i * 2.7), SHELF.edge);
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [-w + (2 * w * i) / n, -w + (2 * w * (i + 1)) / n];
    const p: readonly [P3, P3, P3, P3] = [
      [x0, y(i), z],
      [x1, y(i + 1), z],
      [x1, s.floorY, z + s.d * 0.05],
      [x0, s.floorY, z + s.d * 0.05],
    ];
    c.put('gleam', p);
  }
}

/** The sky's light on the ice: long soft streaks that drift, before anything stands on it. */
export function drawSheens(c: Cards, s: Stage, t: number): void {
  for (const [i, [nx, half, near, rgb, a]] of SHEENS.entries()) {
    const z = (SHELF.edge + near) / 2;
    const x = xAt(s, nx + 0.05 * Math.sin(t * 0.13 + i * 2), z);
    lying(
      c,
      s,
      'shine',
      x,
      z * s.d,
      (half * s.width) / 2 / seenAt(z),
      ((near - SHELF.edge) / 2) * s.d,
      { rgb, a: a * (0.8 + 0.2 * Math.sin(t * 0.4 + i * 1.7)) },
    );
  }
}

/** Warm light on the ice in front of the hut and the igloo. */
export function drawWarmth(c: Cards, s: Stage, t: number): void {
  const h = hutAt(s);
  lying(
    c,
    s,
    'pool',
    h.x,
    h.z + h.h * 0.36,
    h.w * 1.2,
    h.h * 0.42,
    { rgb: WARM, a: 0.8 * lampAt(t) },
    2,
  );
  const p = porchLight(s);
  lying(c, s, 'pool', p.x, p.z, p.w, p.w * 0.8, { rgb: p.rgb, a: 0.8 }, 2);
}

/** Glitter: points that catch the light a moment, then others. */
export function drawGlitter(c: Cards, s: Stage, t: number, low: boolean): void {
  const n = low ? GLITTER.low : GLITTER.full;
  for (let i = 0; i < n; i++) {
    const g = glintAt(i, t);
    if (g.a < 0.06) continue;
    const z = GLITTER.far + (GLITTER.near - GLITTER.far) * g.v;
    const h = tallAt(s, pick(s, GLITTER.h), z) * (0.6 + (0.8 * ((i * 5) % 7)) / 7);
    stand(
      c,
      'spark',
      xAt(s, (g.u * 2 - 1) * 1.1, z),
      s.floorY - h * 0.4,
      z * s.d,
      h,
      { a: g.a * 0.95 },
      i,
    );
  }
}
