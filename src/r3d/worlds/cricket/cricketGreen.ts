/** What stands round the green as real geometry: the sightscreen on its wheels, the picket fence and the pavilion with its porch and clock. */

import { seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, FENCE, PAVILION as P, SCREEN as W, WOODS } from './cricket.data';
import { face, fenceZ, mul, painted, pick, post, uvOf, type P3 } from './cricketKit';

/** A strip of one painted thing repeated right across the view and past both sides of it. */
function across(b: Builder, s: Stage, id: 'woods' | 'fence', z: number, seen: number, lit: number, sway: number): void {
  const h = (seen * s.height) / seenAt(z);
  const [, , bw, bh] = BOXES[id];
  const w = (h * bw) / bh;
  const half = (s.width / 2 / seenAt(z)) * 1.2 + s.d * 0.14;
  const n = Math.ceil((half * 2) / w);
  const [u0, v0, u1, v1] = uvOf(id);
  const haze = hazeAt(s, z) * (id === 'woods' ? 1 : 0.3);
  for (let i = 0; i < n; i++) {
    const x = -((n * w) / 2) + i * w;
    const p = (px: number, y: number, u: number, v: number, sw: number): number =>
      b.point([px, s.floorY + y, z * s.d], u, v, [lit, lit, lit], 1, KIND.prop, haze, sw, i);
    b.quad(p(x, h, u0, v0, sway), p(x + w, h, u1, v0, sway), p(x + w, 0, u1, v1, 0), p(x, 0, u0, v1, 0));
  }
}

/** The far line of trees that closes the green. */
export const woods = (b: Builder, s: Stage): void =>
  across(b, s, 'woods', WOODS.z, pick(s, WOODS.h), 1, 0.05);

/** The white pickets, their long shade on the grass first. */
export function fence(b: Builder, s: Stage): void {
  const z = fenceZ(s) - FENCE.back;
  const h = (pick(s, FENCE.h) * s.height) / seenAt(z);
  blob(b, [h * 0.6, s.floorY + 0.3, z * s.d + h * 0.3], (s.width / seenAt(z)) * 0.9, h * 0.7, 0.3);
  across(b, s, 'fence', z, pick(s, FENCE.h), 1, 0);
}

/** The sightscreen: cream slats with a lit left edge and a dark gap between, a steel frame, a stay at each side and four wheels. */
export function sightscreen(b: Builder, s: Stage): void {
  const z = fenceZ(s) - W.back;
  const { x, h } = standAt(s, { x: pick(s, W.x), z, h: pick(s, W.h) });
  const half = (pick(s, W.half) * (s.width / 2)) / seenAt(z);
  const y0 = s.floorY + h * W.feet;
  const y1 = s.floorY + h;
  const f = z * s.d;
  const deep = h * W.thick * 3;
  const e = h * 0.018;
  const haze = hazeAt(s, z) * 0.35;
  blob(b, [x + h * 0.16, s.floorY + 0.5, f + h * 0.06], half * 1.16, h * 0.2, 0.42);
  // The stays lean out behind it, then the board's thick right side.
  for (const d of [-1, 1]) {
    const foot: P3 = [x + d * (half + h * 0.2), s.floorY, f - deep];
    const top: P3 = [x + d * half * 0.97, y0 + (y1 - y0) * 0.62, f - 1];
    const wide = h * 0.028;
    const bar = (k: number, c: Rgb): void =>
      face(b, [[top[0] - wide * k, top[1], top[2]], [top[0] + wide * k, top[1], top[2]], [foot[0] + wide * k, foot[1], foot[2]], [foot[0] - wide * k, foot[1], foot[2]]], c, haze);
    bar(1.5, W.ink);
    bar(0.9, W.steel);
  }
  face(b, [[x - half - e, y1 + e, f], [x + half + e * 1.6, y1 + e, f], [x + half + e * 1.6, y0 - e, f], [x - half - e, y0 - e, f]], W.ink, haze);
  const step = (half * 2) / W.slats;
  for (let i = 0; i < W.slats; i++) {
    const l = x - half + i * step;
    const r = l + step * (1 - W.gap);
    const t = i / (W.slats - 1);
    // The sun is on the left: the boards cool toward the right, each with a bright edge and its own small tilt.
    const k = 1.05 - 0.13 * t + (i % 3 === 1 ? -0.025 : 0);
    const c = mul(W.cream, k);
    const q = (a: number, d: number, col: Rgb, foot: number): void =>
      face(b, [[a, y1, f], [d, y1, f], [d, y0, f], [a, y0, f]], col, haze, foot);
    q(l, r, c, 0.9);
    q(l, l + step * 0.12, mul(W.cream, k * 1.06), 0.96);
    q(r - step * 0.14, r, mul(c, 0.88), 0.86);
  }
  // The steel beam under it and the wheels.
  const beam = h * 0.05;
  face(b, [[x - half * 1.06, y0, f + 1], [x + half * 1.06, y0, f + 1], [x + half * 1.06, y0 - beam * 1.5, f + 1], [x - half * 1.06, y0 - beam * 1.5, f + 1]], W.ink, haze);
  face(b, [[x - half * 1.05, y0 - beam * 0.25, f + 1], [x + half * 1.05, y0 - beam * 0.25, f + 1], [x + half * 1.05, y0 - beam * 1.25, f + 1], [x - half * 1.05, y0 - beam * 1.25, f + 1]], W.steel, haze, 0.75);
  for (const d of [-0.94, -0.34, 0.34, 0.94]) wheel(b, x + d * half, s.floorY + h * 0.052, f + 2, h * 0.052, haze);
}

/** A small wheel: a tyre, a steel hub. */
function wheel(b: Builder, x: number, y: number, z: number, r: number, haze: number): void {
  const disc = (k: number, c: Rgb): void => {
    const mid = b.point([x, y, z], 0, 0, c, 1, KIND.plain, haze);
    const ring = [...Array(13).keys()].map((i) => {
      const a = (i / 12) * Math.PI * 2;
      return b.point([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, z], 0, 0, c, 1, KIND.plain, haze);
    });
    for (let i = 0; i < 12; i++) b.index.push(mid, ring[i] ?? 0, ring[i + 1] ?? 0);
  };
  disc(1, W.ink);
  disc(0.45, W.steel);
}

/** The pavilion: its long front and its right side, a tiled roof, a clock on the ridge, and a porch of posts under a striped canopy. */
export function pavilion(b: Builder, s: Stage): void {
  const z = fenceZ(s) - P.back;
  const { x, h } = standAt(s, { x: pick(s, P.x), z, h: pick(s, P.h) });
  const y = s.floorY;
  const f = z * s.d;
  const back = f - h * P.deep;
  const l = x - (h * P.w) / 2;
  const r = x + (h * P.w) / 2;
  const o = h * P.eave;
  const ridge = y + h * (1 + P.roof);
  const mid = (f + back) / 2;
  const haze = hazeAt(s, z) * 0.35;
  const porch = f + h * P.porch;
  blob(b, [x + h * 0.25, y + 0.4, f + h * 0.2], h * P.w * 0.72, h * 0.95, 0.4);
  // The side the eye sees, its gable, then the front.
  painted(b, [[r, y + h, f], [r, y + h, back], [r, y, back], [r, y, f]], 'pav_side', 0.86, haze);
  const g = (p: P3, k: number): number => b.point(p, 0, 0, mul(P.board, k), 1, KIND.plain, haze);
  b.index.push(g([r, y + h, f], 0.84), g([r, ridge - o * 0.4, mid], 0.96), g([r, y + h, back], 0.8));
  painted(b, [[l, y + h, f], [r, y + h, f], [r, y, f], [l, y, f]], 'pav_front', 1.03, haze);
  // The clock stands on the ridge behind the front slope.
  const c = h * 0.36;
  face(b, [[x - c * 1.16, ridge + c * 1.5, mid], [x + c * 1.16, ridge + c * 1.5, mid], [x + c * 1.16, ridge - c * 0.6, mid], [x - c * 1.16, ridge - c * 0.6, mid]], W.ink, haze);
  face(b, [[x - c * 1.06, ridge + c * 1.4, mid], [x + c * 1.06, ridge + c * 1.4, mid], [x + c * 1.06, ridge - c * 0.6, mid], [x - c * 1.06, ridge - c * 0.6, mid]], P.white, haze, 0.88);
  painted(b, [[x - c * 0.86, ridge + c * 1.22, mid], [x + c * 0.86, ridge + c * 1.22, mid], [x + c * 0.86, ridge - c * 0.5, mid], [x - c * 0.86, ridge - c * 0.5, mid]], 'clock', 1.04, haze);
  const cap = (k: number, col: Rgb): void => {
    const p = (q: P3): number => b.point(q, 0, 0, col, 1, KIND.plain, haze);
    b.index.push(p([x - c * 1.4 * k, ridge + c * 1.45, mid]), p([x, ridge + c * (1.45 + 0.95 * k), mid]), p([x + c * 1.4 * k, ridge + c * 1.45, mid]));
  };
  cap(1.1, W.ink);
  cap(0.92, [0.93, 0.42, 0.5]);
  painted(b, [[l - o, ridge, mid], [r + o, ridge, mid], [r + o, y + h - o * 0.5, f + o], [l - o, y + h - o * 0.5, f + o]], 'pav_roof', 1.05, haze);
  // The porch: its floor and step, posts with rails between, the striped canopy last.
  const floor = y + h * 0.13;
  face(b, [[l, floor, f], [r, floor, f], [r, floor, porch], [l, floor, porch]], P.board, haze, 1.08);
  face(b, [[l, floor, porch], [r, floor, porch], [r, y, porch], [l, y, porch]], mul(P.board, 0.72), haze, 0.8);
  const step = h * 0.2;
  face(b, [[x - step, floor - h * 0.05, porch + h * 0.12], [x + step, floor - h * 0.05, porch + h * 0.12], [x + step, y, porch + h * 0.12], [x - step, y, porch + h * 0.12]], mul(P.board, 0.92), haze, 0.8);
  const eave = y + h * 0.86;
  for (let i = 0; i < P.posts; i++) {
    const px = l + ((r - l) * (i + 0.12)) / (P.posts - 0.76);
    post(b, px, y, eave, porch, h * 0.026, P.white, haze, W.ink);
    if (i === P.posts - 1 || i === 2 || i === 1) continue;
    const next = l + ((r - l) * (i + 1.12)) / (P.posts - 0.76);
    for (const [up, k, col] of [[0.4, 1.7, W.ink], [0.4, 1, P.white]] as const)
      face(b, [[px, y + h * up + h * 0.022 * k, porch], [next, y + h * up + h * 0.022 * k, porch], [next, y + h * up - h * 0.022 * k, porch], [px, y + h * up - h * 0.022 * k, porch]], col, haze, 0.85);
  }
  painted(b, [[l - o * 0.4, y + h * 1.02, f], [r + o * 0.4, y + h * 1.02, f], [r + o * 0.8, eave - h * 0.06, porch + o * 0.7], [l - o * 0.8, eave - h * 0.06, porch + o * 0.7]], 'canopy', 1.05, haze);
}
