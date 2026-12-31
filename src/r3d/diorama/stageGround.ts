/** The still ground of the stage: sky, lawn, the rails behind the boards and the sunbeams. */

import { AIR, ATLAS_PX, FENCE, FLOOR, SKY_BOX } from './diorama.data';
import { pastView, seenAt, slideReach, type Stage, type Stand } from './dioramaRules';
import { Builder, hazeAt } from './stageBuilder';
import { skyStops, skyTint } from '../look/air/gradeRules';
import { KIND } from './stageMaterial';

/** What tells the shader that this paint is the open sky (`what.z` below 0): it takes the sky's light, no cut edge and no lean. */
const OPEN_SKY = -1;

/** A picture's region the sky (or a back wall) is cut from, and the picture's side in px. */
export interface SkyArt {
  readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly px: number;
}

const GARDEN_SKY: SkyArt = { box: SKY_BOX, px: ATLAS_PX };

export function sky(b: Builder, s: Stage, art: SkyArt = GARDEN_SKY): void {
  const z = -2.2;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * 0.3;
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.4;
  const u = (x: number): number => (art.box.x + 2 + x * (art.box.w - 4)) / art.px;
  const v = (y: number): number => (art.box.y + 2 + y * (art.box.h - 4)) / art.px;
  // Bands from the top of the dome to its foot: each carries the tint of the sky's light there (look/air; all white with it off).
  const stops = skyStops();
  const p = (x: number, t: number, tu: number): number =>
    b.point(
      [x, top + (low - top) * t, z * s.d],
      u(tu),
      v(t),
      skyTint(t),
      1,
      KIND.paint,
      0,
      OPEN_SKY,
    );
  for (let i = 1; i < stops.length; i++) {
    const t0 = stops[i - 1] ?? 0;
    const t1 = stops[i] ?? 1;
    b.quad(p(-w, t0, 0), p(w, t0, 1), p(w, t1, 1), p(-w, t1, 0));
    // It runs on past each side as its own mirror, as far as the eye can slide: the picture itself is not stretched.
    const more = s.d * pastView(z, 0.3) - s.d * 0.3;
    if (more <= 0) continue;
    const u1 = more / (2 * w);
    b.quad(p(-w - more, t0, u1), p(-w, t0, 0), p(-w, t1, 0), p(-w - more, t1, u1));
    b.quad(p(w, t0, 1), p(w + more, t0, 1 - u1), p(w + more, t1, 1 - u1), p(w, t1, 1));
  }
}

/** The lawn in strips, darker toward the eye and at the sides, sunlit in the middle. */
export function lawn(
  b: Builder,
  s: Stage,
  /** A place's own floor: where its far edge lies (a share of the eye's distance) and one tile's size (the Garden's by default). */
  own?: { readonly far: { readonly tall: number; readonly wide: number }; readonly tile: number },
): void {
  const far = own ? (s.tall ? own.far.tall : own.far.wide) : (s.tall ? FLOOR.fence.tall : FLOOR.fence.wide) - 0.9;
  const tile = own?.tile ?? FLOOR.tile;
  const rows = Math.max(9, Math.ceil((FLOOR.near - far) * 4));
  const cols = 6;
  const ids: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    const z = far + (FLOOR.near - far) * (r / rows);
    const lit = s.width / 2 / seenAt(z) + s.d * Math.max(0.16, -z * 0.14, slideReach() * 1.25);
    const half = s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, -z * 0.14, slideReach() * 1.25));
    ids.push([]);
    for (let c = 0; c <= cols; c++) {
      const x = ((c / cols) * 2 - 1) * (half / lit);
      const near = Math.max(0, z / FLOOR.near);
      const sun = 1.1 - 0.3 * near - 0.24 * Math.min(1, x * x);
      const rgb = [sun * 1.02, sun, sun * (0.92 + 0.08 * near)];
      const px = x * lit;
      const pz = z * s.d;
      ids[r]?.push(
        b.point(
          [px, s.floorY, pz],
          px / tile + 0.25,
          pz / tile,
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

/** The two rails behind the boards. */
export function rails(b: Builder, s: Stage, boards: readonly Stand[]): void {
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
export function rays(b: Builder, s: Stage): void {
  for (const [i, [x, z, w, a]] of (
    [
      [-0.75, -0.5, 0.2, 1],
      [-0.55, -0.42, 0.09, 0.6],
      [-0.3, -0.34, 0.13, 0.75],
      [0.2, -0.2, 0.24, 0.6],
      [0.62, -0.3, 0.14, 0.5],
    ] as const
  ).entries()) {
    const k = seenAt(z);
    const top = s.eyeY + (s.height * 0.62 - s.eyeY) / k;
    const half = (w * s.width) / 2 / k;
    const cx = (x * s.width) / 2 / k;
    const lean = (top - s.floorY) * 0.42;
    const p = (px: number, y: number, u: number, v: number): number =>
      b.point([px, y, z * s.d], u, v, AIR.ray, AIR.rays * a, KIND.ray, 0, 0, i * 1.9);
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
