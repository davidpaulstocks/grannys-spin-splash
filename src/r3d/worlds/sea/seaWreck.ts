/** The wreck: a galleon lying on her side in the sand, built of planked sheets bent round her ribs, her after castle still lit, one mast standing with what is left of its sail. */

import type { Stage } from '../../diorama/dioramaRules';
import type { Cards, Four, P3 } from './Cards';
import { WRECK } from './sea.data';
import { deep, pick, ribbon, xAt } from './seaKit';
import { seenAt } from '../../diorama/dioramaRules';

type Local = (x: number, y: number, z: number) => P3;

/** Half the ship's beam at `u` along her (-1 the stern, 1 the bow), a share of her full one: square aft, sharp forward. */
export const beamAt = (u: number): number => (u > 0 ? (1 - u ** 2.6) ** 0.7 : 1 - 0.22 * u * u);
/** Her side's top at `u`, a share of her height: she sweeps up at both ends and steps up at the after castle. */
export const topAt = (u: number): number => 1 + 0.34 * u * u + (u <= WRECK.castle ? WRECK.castleUp : 0);

/** Her own lengths (shares of half her length) as real points. */
function placer(s: Stage): { at: Local; half: number } {
  const w = pick(s, WRECK);
  const half = (w.half * s.width) / seenAt(w.z);
  const [cy, sy] = [Math.cos(WRECK.yaw), Math.sin(WRECK.yaw)];
  const [cl, sl] = [Math.cos(WRECK.list), Math.sin(WRECK.list)];
  const [ct, st] = [Math.cos(WRECK.trim), Math.sin(WRECK.trim)];
  const [ox, oy, oz] = [xAt(s, w.x, w.z), s.floorY - half * WRECK.sunk, w.z * s.d];
  return {
    half,
    at: (x, y, z) => {
      // She lists toward the eye, lifts her bow, and lies aslant.
      const y1 = y * cl - z * sl;
      const z1 = y * sl + z * cl;
      const x2 = x * ct - y1 * st;
      const y2 = x * st + y1 * ct;
      return [ox + (x2 * cy + z1 * sy) * -half, oy + y2 * half, oz + (z1 * cy - x2 * sy) * half];
    },
  };
}

/** Her still parts. */
export function wreckStill(s: Stage, c: Cards): void {
  const { at, half } = placer(s);
  const z = pick(s, WRECK).z;
  const n = WRECK.cells;
  const H = WRECK.high;
  const u = (i: number): number => (i / n) * 2 - 1;
  const side = (i: number, v: number, way: number): P3 => {
    const k = u(i);
    const keel = 0.3 * Math.max(0, k) ** 3;
    const full = 0.34 + 0.66 * v ** 0.55;
    return at(k, H * (keel + (topAt(k) - keel) * v), way * beamAt(k) * full * WRECK.beam);
  };
  /** How far up her side the sand comes: what is under it is not drawn, as nothing hides one card behind another. */
  const sandAt = (i: number): number => {
    let [a, b] = [0, 1];
    if (side(i, 0, 1)[1] >= s.floorY) return 0;
    for (let k = 0; k < 9; k++) {
      const m = (a + b) / 2;
      if (side(i, m, 1)[1] < s.floorY) a = m;
      else b = m;
    }
    return b;
  };
  const sand = [...Array(n + 1).keys()].map(sandAt);
  const cut = (i: number): readonly [number, number] => [1 - (i + 1) / n, 1 - i / n];
  // Seen past her near rail: the far side's inside, then the deck.
  for (let i = 0; i < n; i++) c.put('hull_in', [side(i + 1, 1, -1), side(i, 1, -1), side(i, 0.6, -1), side(i + 1, 0.6, -1)], { cut: cut(i), rgb: deep(z, 0.7) });
  for (let i = 0; i < n; i++) c.put('deck', [side(i + 1, 0.74, -1), side(i, 0.74, -1), side(i, 0.74, 1), side(i + 1, 0.74, 1)], { cut: cut(i), rgb: deep(z, 1.05) });
  // Her castle's front wall, where the deck steps up.
  const k0 = Math.round(((WRECK.castle + 1) / 2) * n);
  c.put('stern', [side(k0, 1.24, 1), side(k0, 1.24, -1), side(k0, 0.7, -1), side(k0, 0.7, 1)], { rgb: deep(z, 1.05) });
  // The bowsprit and the stump of the foremast.
  ribbon(c, 'mast', [at(0.82, H * 1.12, 0), at(1.14, H * 1.5, 0), at(1.42, H * 1.8, 0)], (k) => half * (0.03 - 0.014 * k), deep(z));
  ribbon(c, 'mast', [at(0.5, H * 0.7, 0), at(0.48, H * 1.5, 0), at(0.45, H * 2.05, 0)], () => half * 0.036, deep(z));
  // Her near side, lit from above and darker as it turns under.
  for (let r = 0; r < WRECK.rows; r++)
    for (let i = 0; i < n; i++) {
      const [v0, v1] = [r / WRECK.rows, (r + 1) / WRECK.rows];
      const over = (j: number, v: number): number => Math.max(v, Math.min(1, sand[j] ?? 0));
      const turn = 1 - 0.16 * Math.max(0, u(i + 1)) ** 2;
      c.put('hull', [side(i + 1, over(i + 1, v1), 1), side(i, over(i, v1), 1), side(i, over(i, v0), 1), side(i + 1, over(i + 1, v0), 1)], { cut: cut(i), rows: [1 - v1, 1 - v0], rgb: deep(z, (0.74 + 0.4 * v1) * turn) });
    }
  const on = (k: number, v: number, half2: number, up: number): Four => {
    const p = (a: number, b: number): P3 => {
      const [x, y, zz] = side(((k + a + 1) / 2) * n, v + b, 1);
      return [x, y, zz + 2];
    };
    return [p(half2, up), p(-half2, up), p(-half2, -up), p(half2, -up)];
  };
  c.put('hole', on(0.3, 0.42, 0.2, 0.32), { rgb: deep(z) });
  for (let i = 0; i < n; i++) {
    const lift = (j: number, d: number): P3 => {
      const [x, y, zz] = side(j, 1, 1);
      return [x, y + d * half, zz + 1];
    };
    if (i + 1 === k0) continue;
    c.put('rail', [lift(i + 1, 0.075), lift(i, 0.075), lift(i, -0.012), lift(i + 1, -0.012)], { cut: cut(i), rgb: deep(z, 1.1) });
  }
  // The sand has drifted up against her.
  const [fx, , fz] = at(0.1, 0, WRECK.beam);
  const wide = half * 1.32;
  c.put('dune', [[fx - wide, s.floorY + half * 0.2, fz], [fx + wide, s.floorY + half * 0.2, fz], [fx + wide, s.floorY - half * 0.1, fz], [fx - wide, s.floorY - half * 0.1, fz]], { rgb: deep(z, 1.02) });
}

/** What still moves on her: the mainmast's rag of a sail, and the lamp in her castle that nobody lit. */
export function wreckMoving(s: Stage, c: Cards, t: number): void {
  const { at, half } = placer(s);
  const z = pick(s, WRECK).z;
  const H = WRECK.high;
  ribbon(c, 'mast', [at(-0.12, H * 0.72, 0), at(-0.13, H * 1.9, 0), at(-0.16, H * 3.1, 0)], (k) => half * (0.044 - 0.016 * k), deep(z));
  const yard = H * 2.7;
  const [yl, yr] = [at(0.32, yard * 0.97, 0.05), at(-0.56, yard, 0.05)];
  const foot = (a: P3, k: number): P3 => [a[0] + half * (0.05 * Math.sin(t * 0.8 + k) + 0.03), a[1] - half * (0.62 + 0.02 * Math.sin(t * 0.6 + k * 2)), a[2] + half * 0.06];
  const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const [fl, fr, tm] = [foot(yl, 0), foot(yr, 1.4), mid(yl, yr)];
  const fm = foot(tm, 0.7);
  // In two halves, so that it can billow.
  c.put('sail', [yl, tm, fm, fl], { cut: [0, 0.5], rgb: deep(z, 1.04) });
  c.put('sail', [tm, yr, fr, fm], { cut: [0.5, 1], rgb: deep(z, 0.94) });
  ribbon(c, 'mast', [at(0.4, yard * 0.97, 0.06), at(-0.12, yard * 0.99, 0.06), at(-0.64, yard, 0.06)], () => half * 0.024, deep(z, 0.9));
  const glow = 0.72 + 0.14 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 4.3);
  const [gx, gy, gz] = at(WRECK.castle + 0.02, H * 1.32, WRECK.beam * 0.1);
  const r = half * 0.3;
  c.put('glow', [[gx - r, gy + r, gz], [gx + r, gy + r, gz], [gx + r, gy - r, gz], [gx - r, gy - r, gz]], { rgb: [1, 0.84, 0.42], a: glow });
}
