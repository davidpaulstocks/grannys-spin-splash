/** The street's houses as geometry: each a solid box (side walls, a roof) with a taller painted false front, a boardwalk on the ground, an awning on posts and the shade they throw. Pure of Phaser; drawn farthest first. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import type { Builder, Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, BUILD, DOORWAY, SHEET, type House, type SaloonProp } from './saloon.data';

type V3 = readonly [number, number, number];
const INSET = 1.5;
/** The dark of a house's shade (0 to 1). */
const DARK: Rgb = [0.3, 0.15, 0.26];

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
function uvOf(id: SaloonProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}

/** Where a house stands: `at(across, up, out)` is a point `across` along its front (-1 to 1), `up` its height and `out` toward the street, both in shares of its height. */
export interface Plot {
  readonly at: (across: number, up: number, out: number) => V3;
  readonly h: number;
  /** Its foot's middle. */
  readonly x: number;
  readonly z: number;
}

export function plotOf(s: Stage, p: House): Plot {
  const st = standAt(s, p);
  const [, , bw, bh] = BOXES[p.front];
  const half = (st.h * bw) / bh / 2;
  const a = (p.turn * Math.PI) / 180;
  const [c, n] = [Math.cos(a), Math.sin(a)];
  return {
    h: st.h,
    x: st.x,
    z: st.z,
    at: (across, up, out) => [
      st.x + across * half * c + out * st.h * n,
      s.floorY + up * st.h,
      st.z - across * half * n + out * st.h * c,
    ],
  };
}

/** The doorway of the saloon: the hinge's height and place of each leaf, for the doors that swing. */
export function doorsOf(s: Stage, p: House): { readonly left: V3; readonly right: V3; readonly w: number; readonly h: number } {
  const plot = plotOf(s, p);
  const mid = 1 - (DOORWAY.top + DOORWAY.foot) / 2 + 0.01;
  const left = plot.at(DOORWAY.left * 2 - 1, mid, 0.012);
  const right = plot.at(DOORWAY.right * 2 - 1, mid, 0.012);
  return { left, right, w: (right[0] - left[0]) / 2, h: plot.h * (DOORWAY.foot - DOORWAY.top) * 0.72 };
}

/** One painted face, its corners top-left, top-right, bottom-right, bottom-left. */
function face(b: Builder, id: SaloonProp, pts: readonly [V3, V3, V3, V3], top: Rgb, foot: Rgb, still = true): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
  const q = pts.map((p, i) =>
    b.point(p, uv[i]?.[0] ?? 0, uv[i]?.[1] ?? 0, i < 2 ? top : foot, 1, KIND.prop, BUILD.haze, still ? -1 : 0),
  );
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

/** One flat patch of colour (a shade when `a` is under 1). */
function plain(b: Builder, pts: readonly [V3, V3, V3, V3], rgb: Rgb, a: number, last = a): void {
  const q = pts.map((p, i) => b.point(p, 0, 0, rgb, i < 2 ? a : last, KIND.plain, a < 1 ? 0 : BUILD.haze, -1));
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

const lit = (k: number): Rgb => [k, k, k];

/** One house, from its back to the posts of its porch. `full` false leaves out the skirt. */
export function house(b: Builder, s: Stage, p: House, full: boolean): void {
  const { at, x } = plotOf(s, p);
  const { deep, side, eave, deck, awning } = BUILD;
  // Its shade on the street, falling to the right and toward the eye.
  plain(b, [at(-1, 0, 0), at(1.12, 0, 0), at(1.3, 0, deck.out + 0.34), at(-0.94, 0, deck.out + 0.3)], DARK, 0.36, 0);
  // The side the eye sees: the one toward the middle of the street.
  const e = x > 0 ? -1 : 1;
  const wall = p.wall.map((v) => v * (e > 0 ? 0.74 : 0.98));
  const [near, far]: readonly [V3, V3] = [at(e, side, 0), at(e, side, -deep)];
  const corners: readonly [V3, V3, V3, V3] =
    e > 0
      ? [near, far, at(e, 0, -deep), at(e, 0, 0)]
      : [far, near, at(e, 0, 0), at(e, 0, -deep)];
  face(b, 'planks', corners, wall, wall.map((v) => v * 0.86));
  face(b, 'roof', [at(-1, side + 0.05, -deep), at(1, side + 0.05, -deep), at(1 + eave, side - 0.02, 0), at(-1 - eave, side - 0.02, 0)], lit(1), lit(0.8));
  // The boardwalk, then the false front standing on it.
  const [du, dout] = [deck.up, deck.out];
  face(b, 'deck', [at(-1, du, 0), at(1, du, 0), at(1.02, du, dout), at(-1.02, du, dout)], lit(0.76), lit(1.06));
  plain(b, [at(-1.02, du, dout), at(1.02, du, dout), at(1.02, 0, dout), at(-1.02, 0, dout)], [0.52, 0.32, 0.29], 1);
  face(b, p.front, [at(-1, 1, 0), at(1, 1, 0), at(1, 0.012, 0), at(-1, 0.012, 0)], lit(1.03), lit(0.97));
  if (!p.awning) return;
  // Under the awning it is cool and dim.
  plain(b, [at(-0.98, awning.from, 0.004), at(0.98, awning.from, 0.004), at(0.98, du, 0.004), at(-0.98, du, 0.004)], DARK, BUILD.shade, BUILD.shade * 0.25);
  const w = BUILD.post / 2;
  for (let i = 0; i < p.posts; i++) {
    const t = -0.96 + (1.92 * i) / (p.posts - 1);
    const [lx, , lz] = at(t, 0, awning.out - 0.02);
    const h = plotOf(s, p).h;
    const [y1, y0] = [s.floorY + awning.to * h, s.floorY + du * h];
    face(b, 'post', [[lx - w * h, y1, lz], [lx + w * h, y1, lz], [lx + w * h, y0, lz], [lx - w * h, y0, lz]], lit(1), lit(0.95));
  }
  const { from, to, out } = awning;
  face(b, p.awning, [at(-1, from, 0), at(1, from, 0), at(1.03, to, out), at(-1.03, to, out)], lit(0.98), lit(1.08));
  if (full && p.skirt)
    face(b, p.skirt, [at(-1.03, to, out), at(1.03, to, out), at(1.03, to - BUILD.skirt, out), at(-1.03, to - BUILD.skirt, out)], lit(1), lit(0.95));
}
