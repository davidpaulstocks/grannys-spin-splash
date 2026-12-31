/** The Jungle's solid things as geometry: the woods in strips, the stepped temple with its stair and shrine, the causeway of slabs, the cliff with its pool, and the canopy hung from the top. Pure of Phaser; each drawn from its back to its front. */

import { pastView, seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { atSeen } from '../../look/life/lifePlace';
import { BOXES, CAUSEWAY, CLIFF, HUNG, SHEET, TEMPLE, WOODS, type Hung, type JungleProp } from './jungle.data';

type V3 = readonly [number, number, number];
type Quad = readonly [V3, V3, V3, V3];
/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;
const INK_RGB: Rgb = [0.2, 0.16, 0.27];
const lit = (k: number): Rgb => [k, k, k];

/** A thing's corners on the sheet, 0 to 1; `span` takes only so much of its width (from its middle), so blocks keep their size on a shorter step. */
function uvOf(id: JungleProp, span = 1): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  const cut = ((1 - Math.min(1, span)) * w) / 2;
  return [
    (x + cut + INSET) / SHEET.w,
    (y + INSET) / SHEET.h,
    (x + w - cut - INSET) / SHEET.w,
    (y + h - INSET) / SHEET.h,
  ];
}

/** One painted face, its corners top-left, top-right, bottom-right, bottom-left. */
function face(b: Builder, id: JungleProp, pts: Quad, top: Rgb, foot: Rgb, haze: number, span = 1): void {
  const [u0, v0, u1, v1] = uvOf(id, span);
  const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
  const q = pts.map((p, i) => b.point(p, uv[i]?.[0] ?? 0, uv[i]?.[1] ?? 0, i < 2 ? top : foot, 1, KIND.prop, haze, -1));
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

/** One flat patch of colour (a shade when `a` is under 1). */
function plain(b: Builder, pts: Quad, rgb: Rgb, a: number, haze: number, last = a): void {
  const q = pts.map((p, i) => b.point(p, 0, 0, rgb, i < 2 ? a : last, KIND.plain, haze, -1));
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

/** The woods behind, side by side past both ends of what the eye can slide to; every other length is turned round, so they meet. */
export function woods(b: Builder, s: Stage): void {
  for (const { prop, z, h, air } of WOODS) {
    const at = standAt(s, { x: 0, z, h: s.tall ? h.tall : h.wide });
    const [, , bw, bh] = BOXES[prop];
    const w = (at.h * bw) / bh;
    const half = s.width / 2 / seenAt(z) + s.d * pastView(z, 0.3);
    const n = Math.ceil(half / w);
    const [u0, v0, u1, v1] = uvOf(prop);
    for (let i = -n; i < n; i++) {
      const [l, r] = i % 2 ? [u1, u0] : [u0, u1];
      const p = (x: number, y: number, u: number, v: number): number =>
        b.point([x, y, at.z], u, v, lit(1), 1, KIND.prop, air, -1);
      b.quad(
        p(i * w, at.y + at.h, l, v0),
        p((i + 1) * w, at.y + at.h, r, v0),
        p((i + 1) * w, at.y - at.h * 0.05, r, v1),
        p(i * w, at.y - at.h * 0.05, l, v1),
      );
    }
  }
}

/** Where the temple stands: a point `across`, `up` and `out` toward the eye from its lowest step's foot, all in shares of its height. */
export function templeAt(s: Stage): (across: number, up: number, out: number) => V3 {
  const st = standAt(s, s.tall ? TEMPLE.at.tall : TEMPLE.at.wide);
  return (across, up, out) => [st.x + across * st.h, s.floorY + up * st.h, st.z + out * st.h];
}

/** The stepped temple, from its shrine down to the foot of its stair. */
export function temple(b: Builder, s: Stage): void {
  const at = templeAt(s);
  const { tiers, shrine, stair, haze } = TEMPLE;
  const edge = 0.012;
  const base = tiers[tiers.length - 1]?.top ?? 0;
  face(
    b,
    'shrine',
    [at(-shrine.half, shrine.top, -shrine.back), at(shrine.half, shrine.top, -shrine.back), at(shrine.half, base - 0.01, -shrine.back), at(-shrine.half, base - 0.01, -shrine.back)],
    lit(1.04),
    lit(1),
    haze,
  );
  for (let i = tiers.length - 1; i >= 0; i--) {
    const t = tiers[i];
    if (!t) continue;
    const low = tiers[i - 1]?.top ?? 0;
    const behind = tiers[i + 1]?.back ?? shrine.back;
    const wide = t.half * 1.02;
    // Its flat top as far back as the next step, a dark line under everything, then its front.
    face(b, 'ledge', [at(-t.half, t.top, -behind), at(t.half, t.top, -behind), at(wide, t.top, -t.back), at(-wide, t.top, -t.back)], lit(0.84), lit(1.08), haze);
    plain(b, [at(-wide - edge, t.top + edge, -t.back), at(wide + edge, t.top + edge, -t.back), at(wide + edge * 2, low - edge, -t.back), at(-wide - edge * 2, low - edge, -t.back)], INK_RGB, 1, haze);
    face(b, 'course', [at(-wide, t.top, -t.back), at(wide, t.top, -t.back), at(wide + edge, low, -t.back), at(-wide - edge, low, -t.back)], lit(1.05), lit(0.9), haze, t.half / (tiers[0]?.half ?? 1));
  }
  // The stair comes out over every step; a low wall each side of it.
  const [top, foot]: readonly [readonly [number, number], readonly [number, number]] = [[base, -(tiers[tiers.length - 1]?.back ?? 0)], [0, stair.out]];
  const slope = (l: number, r: number): Quad => [at(l, top[0], top[1]), at(r, top[0], top[1]), at(r, foot[0], foot[1]), at(l, foot[0], foot[1])];
  plain(b, slope(-stair.half - stair.rail - edge, stair.half + stair.rail + edge), INK_RGB, 1, haze);
  plain(b, slope(-stair.half - stair.rail, -stair.half), [0.93, 0.88, 0.74], 1, haze);
  plain(b, slope(stair.half, stair.half + stair.rail), [0.74, 0.7, 0.66], 1, haze);
  face(b, 'stair', slope(-stair.half, stair.half), lit(1), lit(1.04), haze);
}

/** The slabs from the temple's stair to the eye. */
export function causeway(b: Builder, s: Stage): void {
  const from = (templeAt(s)(0, 0, TEMPLE.stair.out)[2] - 4) / s.d;
  const cx = templeAt(s)(0, 0, 0)[0];
  const half = ((s.tall ? CAUSEWAY.half.tall : CAUSEWAY.half.wide) * s.width) / 2;
  const n = Math.round((CAUSEWAY.near - from) * CAUSEWAY.rows);
  for (let i = 0; i < n; i++) {
    const z0 = from + ((CAUSEWAY.near - from) * i) / n;
    const z1 = from + ((CAUSEWAY.near - from) * (i + 1)) / n;
    // It bends from the temple's door to the middle of the view.
    const mid = (z: number): number => cx * Math.min(1, Math.max(0, z / from)) ** 1.5;
    const y = s.floorY + 0.6;
    const sun = (z: number): Rgb => lit(1.02 - 0.26 * Math.max(0, z));
    const [u0, v0, u1, v1] = uvOf('flag');
    const p = (side: number, z: number, u: number, v: number): number =>
      b.point([mid(z) + side * half, y, z * s.d], u, v, sun(z), 1, KIND.prop, hazeAt(s, z) * CAUSEWAY.haze, -1);
    b.quad(p(-1, z0, u0, v0), p(1, z0, u1, v0), p(1, z1, u1, v1), p(-1, z1, u0, v1));
  }
}

/** The strip the water falls down, for the water that runs (`jungleLife.ts`): its middle, width and height. */
export function fallOf(s: Stage): { readonly x: number; readonly y: number; readonly z: number; readonly w: number; readonly h: number } {
  const st = standAt(s, s.tall ? CLIFF.at.tall : CLIFF.at.wide);
  const { left, right, top, out } = CLIFF.fall;
  return { x: st.x, y: s.floorY + (top * st.h) / 2, z: st.z + out * st.h, w: (right - left) * st.h * 1.1, h: top * st.h };
}

/** The cliff and the pool before it. */
export function cliff(b: Builder, s: Stage): void {
  const st = standAt(s, s.tall ? CLIFF.at.tall : CLIFF.at.wide);
  const haze = hazeAt(s, st.z / s.d) * 0.6;
  const w = CLIFF.half * st.h;
  blob(b, [st.x + w * 0.1, s.floorY, st.z + st.h * 0.05], w * 1.25, st.h * 0.2, 0.34);
  face(b, 'cliff', [[st.x - w, s.floorY + st.h, st.z], [st.x + w, s.floorY + st.h, st.z], [st.x + w, s.floorY, st.z], [st.x - w, s.floorY, st.z]], lit(1.02), lit(0.96), haze);
  const { half, deep, out } = CLIFF.pool;
  const [pw, z0, z1] = [half * st.h, st.z + (out - deep) * st.h, st.z + (out + deep) * st.h];
  const y = s.floorY + 1;
  face(b, 'pool', [[st.x - pw, y, z0], [st.x + pw, y, z0], [st.x + pw, y, z1], [st.x - pw, y, z1]], lit(1.04), lit(1.04), haze);
}

/** What hangs into the top of the view: held at its top edge, moved by the air at its foot. */
export function canopy(b: Builder, s: Stage): void {
  const one = (p: Hung): void => {
    const at = atSeen(s, p.x, p.y, p.z);
    const h = (p.h * s.height) / at.k;
    const [, , bw, bh] = BOXES[p.prop];
    const w = (h * bw) / bh / 2;
    const [u0, v0, u1, v1] = uvOf(p.prop);
    const [l, r] = p.flip ? [u1, u0] : [u0, u1];
    const haze = hazeAt(s, p.z) * 0.6;
    const q = (x: number, y: number, u: number, v: number, sway: number): number =>
      b.point([at.x + x, at.y + y, at.z], u, v, lit(p.lit), 1, KIND.prop, haze, sway, p.x * 5);
    b.quad(q(-w, 0, l, v0, 0), q(w, 0, r, v0, 0), q(w, -h, r, v1, p.sway), q(-w, -h, l, v1, p.sway));
  };
  for (const p of s.tall ? HUNG.tall : HUNG.wide) one(p);
}
