/** Stands the flats, the lawn, the sky and their shadows on the stage as one geometry, farthest first. */

import { COVER_PLACES, OCCLUDERS_ON } from './occluder.data';
import { BufferAttribute, BufferGeometry } from 'three';

import {
  AIR,
  ATLAS_PX,
  FENCE,
  FLOOR,
  SKY_BOX,
  TALL,
  WIDE,
  WILD,
  type PartName,
  type Place,
} from './diorama.data';
import { fenceOf, seenAt, standAt, type Stage, type Stand } from './dioramaRules';
import type { Flat } from './flats';
import { KIND } from './stageMaterial';

type Rgb = readonly number[];
interface Standing extends Stand {
  readonly part: PartName;
  readonly turn: number;
  readonly flip: boolean;
  readonly lit: number;
}

/** Grows the one geometry. */
export class Builder {
  readonly at: number[] = [];
  readonly uv: number[] = [];
  readonly tint: number[] = [];
  readonly what: number[] = [];
  readonly index: number[] = [];

  point(p: Rgb, u: number, v: number, rgb: Rgb, a: number, kind: number, haze: number): number {
    this.at.push(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0);
    this.uv.push(u, v);
    this.tint.push(rgb[0] ?? 1, rgb[1] ?? 1, rgb[2] ?? 1, a);
    this.what.push(kind, haze);
    return this.at.length / 3 - 1;
  }

  quad(a: number, b: number, c: number, d: number): void {
    this.index.push(a, b, c, a, c, d);
  }

  done(): BufferGeometry {
    const g = new BufferGeometry();
    const put = (name: string, list: number[], n: number): void =>
      void g.setAttribute(name, new BufferAttribute(new Float32Array(list), n));
    put('position', this.at, 3);
    put('uv', this.uv, 2);
    put('tint', this.tint, 4);
    put('what', this.what, 2);
    g.setIndex(this.index);
    return g;
  }
}

const WHITE: Rgb = [1, 1, 1];
const RAD = Math.PI / 180;

/** The air in front of depth share `z`: none on the play plane, thicker toward the fence and behind it. */
function hazeAt(s: Stage, z: number): number {
  const fence = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  if (z >= 0) return 0;
  if (z >= fence) return AIR.atFence * (z / fence);
  return AIR.atFence + (AIR.behind - AIR.atFence) * Math.min(1, (fence - z) * 4);
}

function sky(b: Builder, s: Stage): void {
  const z = -2.2;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * 0.3;
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.4;
  const u = (x: number): number => (SKY_BOX.x + 2 + x * (SKY_BOX.w - 4)) / ATLAS_PX;
  const v = (y: number): number => (SKY_BOX.y + 2 + y * (SKY_BOX.h - 4)) / ATLAS_PX;
  const p = (x: number, y: number, tu: number, tv: number): number =>
    b.point([x, y, z * s.d], u(tu), v(tv), WHITE, 1, KIND.paint, 0);
  b.quad(p(-w, top, 0, 0), p(w, top, 1, 0), p(w, low, 1, 1), p(-w, low, 0, 1));
}

/** The lawn in strips, darker toward the eye and at the sides, sunlit in the middle. */
function lawn(b: Builder, s: Stage): void {
  const far = (s.tall ? FLOOR.fence.tall : FLOOR.fence.wide) - 0.9;
  const rows = 9;
  const cols = 6;
  const ids: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    const z = far + (FLOOR.near - far) * (r / rows);
    const half = s.width / 2 / seenAt(z) + s.d * 0.16;
    ids.push([]);
    for (let c = 0; c <= cols; c++) {
      const x = (c / cols) * 2 - 1;
      const near = Math.max(0, z / FLOOR.near);
      const sun = 1.1 - 0.3 * near - 0.24 * x * x;
      const rgb = [sun * 1.02, sun, sun * (0.92 + 0.08 * near)];
      const px = x * half;
      const pz = z * s.d;
      ids[r]?.push(
        b.point(
          [px, s.floorY, pz],
          px / FLOOR.tile + 0.25,
          pz / FLOOR.tile,
          rgb,
          1,
          KIND.grass,
          hazeAt(s, z) * 1.4,
        ),
      );
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      b.quad(
        ids[r]?.[c] ?? 0,
        ids[r]?.[c + 1] ?? 0,
        ids[r + 1]?.[c + 1] ?? 0,
        ids[r + 1]?.[c] ?? 0,
      );
}

/** One flat, standing. */
function stand(b: Builder, s: Stage, f: Flat, p: Standing): void {
  const haze = hazeAt(s, p.z / s.d);
  const wood = p.part.startsWith('slat');
  const card = wood ? AIR.edgeWood : AIR.edgeCard;
  const c = Math.cos(p.turn * RAD);
  const n = Math.sin(p.turn * RAD);
  const first = b.at.length / 3;
  const side = p.flip ? -1 : 1;
  for (let i = 0; i < f.edge.length; i++) {
    const x = (f.at[i * 3] ?? 0) * p.h * side;
    const y = (f.at[i * 3 + 1] ?? 0) * p.h;
    const z = (f.at[i * 3 + 2] ?? 0) * p.h;
    const e = f.edge[i];
    // The foot of a flat stands in the grass's own shade.
    const foot = Math.min(1, 0.72 + (y / p.h) * 1.6);
    const lit = p.lit * foot;
    b.point(
      [p.x + x * c + z * n, p.y + y, p.z - x * n + z * c],
      f.uv[i * 2] ?? 0,
      f.uv[i * 2 + 1] ?? 0,
      e ? card.map((v) => v * lit) : [lit, lit, lit],
      1,
      e ? KIND.plain : KIND.paint,
      haze,
    );
  }
  for (const i of f.index) b.index.push(first + i);
}

/** Its shadow, laid on the lawn away from the sun, and the dark where it meets the ground. */
function cast(b: Builder, s: Stage, f: Flat, p: Standing, strength: number): void {
  const first = b.at.length / 3;
  const c = Math.cos(p.turn * RAD) * (p.flip ? -1 : 1);
  const ids: number[] = [];
  for (let i = 0; i < f.edge.length; i++) {
    const x = (f.at[i * 3] ?? 0) * p.h * c;
    const y = (f.at[i * 3 + 1] ?? 0) * p.h + p.y - s.floorY;
    const fade = strength * Math.max(0.25, 1 - (y / p.h) * 0.6);
    ids.push(
      b.point(
        [p.x + x + y * AIR.falls.x, s.floorY, p.z + y * AIR.falls.z],
        f.uv[i * 2] ?? 0,
        f.uv[i * 2 + 1] ?? 0,
        WHITE,
        fade,
        KIND.cast,
        0,
      ),
    );
  }
  for (let i = 0; i < f.index.length; i += 3) {
    const t = [f.index[i] ?? 0, f.index[i + 1] ?? 0, f.index[i + 2] ?? 0];
    if (!t.some((j) => f.edge[j])) b.index.push(...t.map((j) => first + j));
  }
}

export function blob(b: Builder, at: Rgb, halfW: number, halfD: number, a: number): void {
  const [x = 0, y = 0, z = 0] = at;
  const p = (u: number, v: number): number =>
    b.point([x + u * halfW, y, z + v * halfD], u, v, WHITE, a, KIND.blob, 0);
  b.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1));
}

/** The two rails behind the boards. */
function rails(b: Builder, s: Stage, boards: readonly Stand[]): void {
  const one = boards[0];
  if (!one) return;
  const h = one.h;
  const x = Math.abs(one.x) + h;
  const haze = hazeAt(s, one.z / s.d);
  for (const [y, t] of [
    [0.74, 0.055],
    [0.2, 0.055],
  ] as const) {
    const p = (px: number, py: number, lit: number): number =>
      b.point(
        [px, one.y + py * h, one.z - h * 0.03],
        0,
        0,
        FENCE.rail.map((v) => v * lit),
        1,
        KIND.plain,
        haze,
      );
    b.quad(p(-x, y + t, 1.1), p(x, y + t, 1.1), p(x, y - t, 0.8), p(-x, y - t, 0.8));
  }
}

/** Sunbeams from the upper left, between the fence and the play plane. */
function rays(b: Builder, s: Stage): void {
  for (const [x, z, w, a] of [
    [-0.75, -0.5, 0.2, 1],
    [-0.3, -0.34, 0.13, 0.75],
    [0.2, -0.2, 0.24, 0.6],
  ] as const) {
    const k = seenAt(z);
    const top = s.eyeY + (s.height * 0.62 - s.eyeY) / k;
    const half = (w * s.width) / 2 / k;
    const cx = (x * s.width) / 2 / k;
    const lean = (top - s.floorY) * 0.42;
    const p = (px: number, y: number, u: number, v: number): number =>
      b.point([px, y, z * s.d], u, v, AIR.ray, AIR.rays * a, KIND.ray, 0);
    const mid = (l: number, r: number, lu: number, ru: number): void =>
      b.quad(
        p(cx + l * half * 0.6, top, lu, 1),
        p(cx + r * half * 0.6, top, ru, 1),
        p(cx + lean + r * half * 1.5, s.floorY, ru, 0),
        p(cx + lean + l * half * 1.5, s.floorY, lu, 0),
      );
    mid(-1, 0, -1, 0);
    mid(0, 1, 0, 1);
  }
}

/** The whole still stage. `full` false leaves out the sunbeams and the extra flats. */
export function stageGeometry(
  s: Stage,
  flats: ReadonlyMap<PartName, Flat>,
  full: boolean,
): BufferGeometry {
  const b = new Builder();
  const places: Standing[] = (s.tall ? TALL : WIDE)
    .filter((p: Place) => full || !p.extra)
    .map((p) => ({
      ...standAt(s, p),
      part: p.part,
      turn: p.turn ?? 0,
      flip: !!p.flip,
      lit: p.lit ?? 1,
    }));
  if (full)
    WILD.at.forEach(([x, z, k], i) => {
      const h = (s.tall ? WILD.h.tall : WILD.h.wide) * k;
      places.push({
        ...standAt(s, { x, z, h }),
        part: WILD.parts[i % WILD.parts.length] ?? 'tulips',
        turn: ((i * 37) % 40) - 20,
        flip: i % 2 === 1,
        lit: 1.2,
      });
    });
  const boards: Standing[] = fenceOf(s);
  const all = [...places, ...boards].sort((p, q) => p.z - q.z);
  const fenceZ = boards[0]?.z ?? 0;
  const draw = (list: readonly Standing[]): void => {
    for (const p of list) {
      const f = flats.get(p.part);
      if (f) stand(b, s, f, p);
    }
  };
  sky(b, s);
  lawn(b, s);
  draw(all.filter((p) => p.z < fenceZ));
  rails(b, s, boards);
  // Every shadow lies on the lawn before anything in front of the fence stands on it.
  const front = all.filter((p) => p.z >= fenceZ);
  for (const p of front) {
    const f = flats.get(p.part);
    if (f) cast(b, s, f, p, AIR.cast);
    if (!p.part.startsWith('slat'))
      blob(b, [p.x, s.floorY, p.z + p.h * 0.05], p.h * 0.5, p.h * 0.22, AIR.blob);
  }
  if (OCCLUDERS_ON)
    for (const c of s.tall ? COVER_PLACES.tall : COVER_PLACES.wide) {
      const at = standAt(s, c);
      const wide = c.id === 'bush' ? 0.8 : 0.2;
      blob(b, [at.x + at.h * 0.06, s.floorY, at.z + 10], at.h * wide, at.h * 0.16, AIR.blob * 1.3);
    }
  draw(front);
  if (full) rays(b, s);
  return b.done();
}
