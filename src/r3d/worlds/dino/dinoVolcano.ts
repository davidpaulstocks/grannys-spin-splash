/** The valley's volcano as a real cone: gullies that catch the sun on one side, a broken lip with light in its throat, three slow runs of lava. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import type { Builder, Rgb } from '../../diorama/stageBuilder';
import { VOLCANO as V } from './dino.data';
import { blend, dot, pick, type P3 } from './dinoKit';

export interface Cone {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly h: number;
}

/** Where the mountain stands, in real lengths. */
export function coneOf(s: Stage): Cone {
  const at = standAt(s, { x: pick(s, V.x), z: V.z, h: pick(s, V.h) });
  return { x: at.x, y: s.floorY, z: at.z, h: at.h };
}

const gully = (a: number, k: number): number =>
  1 + V.gully * (Math.sin(a * 7 + 1) + 0.6 * Math.sin(a * 13 + k * 3)) * (0.35 + 0.65 * k);

/** A point of the cone: `a` round it (0 faces the eye), `k` from the lip (0) to the foot (1); `out` stands off its face. */
function at(c: Cone, a: number, k: number, out = 0): P3 {
  // A slope that sweeps out at its foot.
  const r = c.h * (V.lip + (V.foot - V.lip) * k ** 1.32) * gully(a, k) + out;
  const lip = k === 0 ? 0.035 * Math.sin(a * 5 + 0.6) + 0.02 * Math.sin(a * 11) : 0;
  return [c.x + Math.sin(a) * r, c.y + c.h * (1 - k + lip), c.z + Math.cos(a) * r * 0.8];
}

/** The sun is up on the left: how lit a face at `a` is, 0 to 1, with its gullies. */
const lit = (a: number, k: number): number => {
  const slope = (gully(a + 0.06, k) - gully(a - 0.06, k)) / 0.12;
  return Math.max(0, Math.min(1, 0.5 - 0.52 * Math.sin(a + 0.25) + slope * 1.1));
};

export function volcano(b: Builder, s: Stage): void {
  const c = coneOf(s);
  const from = -Math.PI / 2 - 0.12;
  const span = Math.PI + 0.24;
  const round = (i: number): number => from + (span * i) / V.segs;
  // Its Ink edge, a hair wider than itself.
  const edge = c.h * 0.012;
  const grid = (paint: (a: number, k: number) => Rgb, out: number): number[][] =>
    [...Array(V.rows + 1).keys()].map((r) =>
      [...Array(V.segs + 1).keys()].map((i) => {
        const [x, y, z] = at(c, round(i), r / V.rows, out);
        return dot(b, [x, y + (r === 0 ? out : 0), z], paint(round(i), r / V.rows), V.haze);
      }),
    );
  const skin = (ids: number[][]): void => {
    for (let r = 0; r < V.rows; r++)
      for (let i = 0; i < V.segs; i++)
        b.quad(ids[r]?.[i] ?? 0, ids[r]?.[i + 1] ?? 0, ids[r + 1]?.[i + 1] ?? 0, ids[r + 1]?.[i] ?? 0);
  };
  // The far side of the lip and the light in the throat are seen over the near one.
  const n = 14;
  const throat = [...Array(n).keys()].map((i) => {
    const a = (i / n) * Math.PI * 2;
    const r = c.h * V.lip * 1.04;
    return dot(b, [c.x + Math.sin(a) * r, c.y + c.h * (1 + 0.05 * Math.max(0, -Math.cos(a)) + 0.02), c.z], i % 2 ? V.throat : V.lava, 0);
  });
  const mid = dot(b, [c.x, c.y + c.h, c.z], V.core, 0);
  for (let i = 0; i < n; i++) b.index.push(mid, throat[i] ?? 0, throat[(i + 1) % n] ?? 0);
  skin(grid(() => V.ink, edge));
  skin(
    grid((a, k) => {
      const rock = blend(V.dark, V.lit, lit(a, k));
      return k < 0.17 ? blend(V.ash, rock, k / 0.17) : rock;
    }, 0),
  );
  runs(b, c);
}

/** Lava down the face: a wide warm run and a bright one inside it. */
function runs(b: Builder, c: Cone): void {
  const n = 9;
  for (const [turn, down, wide] of V.runs)
    for (const [k, rgb] of [
      [1, V.lava],
      [0.45, V.core],
    ] as const) {
      const ids: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const q = (i / n) * down;
        const a = turn + 0.16 * Math.sin(q * 9 + turn * 4) * q;
        const w = wide * k * (0.55 + 0.9 * q) * (i === n ? 0.35 : 1) * (1 + 0.2 * Math.sin(i * 2.3));
        const [x0, y0, z0] = at(c, a - w, q, c.h * 0.01);
        const [x1, y1, z1] = at(c, a + w, q, c.h * 0.01);
        ids.push([dot(b, [x0, y0, z0], rgb, 0), dot(b, [x1, y1, z1], rgb, 0)]);
      }
      for (let i = 0; i < n; i++) b.quad(ids[i]?.[0] ?? 0, ids[i]?.[1] ?? 0, ids[i + 1]?.[1] ?? 0, ids[i + 1]?.[0] ?? 0);
    }
}
