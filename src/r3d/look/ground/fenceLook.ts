/** The fence made hand-built: boards that lean, wander and differ, one of them broken, dark gaps between, weathering, weeds and moss at the feet. */

import type { Board, Stage } from '../../diorama/dioramaRules';
import { KIND } from '../../diorama/stageMaterial';
import { hazeAt } from '../../diorama/stageBuilder';
import { COUNT, SEED, SIZE, WIND } from './ground.data';
import { hash2 } from './noise';
import { card, contact, type LookItem } from './lookDraw';

/** A board of the fence that may lean (`roll`: its top is this far across, a share of its height). */
export interface WornBoard extends Board {
  readonly roll: number;
}

const BROKEN_AT = -0.5;

/** The boards of `fenceOf`, each given its own lean, wander and light; the one nearest `BROKEN_AT` (a share of the half width) is cut short and falling. */
export function weatherBoards(boards: readonly Board[], s: Stage): WornBoard[] {
  const step = boards.length > 1 ? (boards[1]?.x ?? 0) - (boards[0]?.x ?? 0) : 1;
  const at = (BROKEN_AT * s.width) / 2 / (1 / (1 - (boards[0]?.z ?? 0) / s.d));
  let broken = 0;
  boards.forEach((b, i) => {
    if (Math.abs(b.x - at) < Math.abs((boards[broken]?.x ?? 0) - at)) broken = i;
  });
  return boards.map((b, i) => {
    const r = (k: number): number => hash2(i, k, SEED) - 0.5;
    const wander = r(1) * step * (i % 5 === 2 ? 0.34 : 0.12);
    const base = {
      ...b,
      x: b.x + wander,
      lit: b.lit * (0.9 + 0.2 * (r(2) + 0.5)),
      turn: b.turn + r(3) * 7,
    };
    if (i === broken) return { ...base, h: b.h * 0.6, turn: 15, roll: 0.24, lit: base.lit * 0.88 };
    if (i === broken + 1) return { ...base, roll: -0.07 };
    return { ...base, roll: r(4) * 0.14 };
  });
}

const GAP: readonly number[] = [0.26, 0.19, 0.15];

/** Everything the fence adds: dark gaps behind the boards, grain over them, moss and weeds at their feet. */
export function fenceItems(s: Stage, boards: readonly WornBoard[], full: boolean): LookItem[] {
  const out: LookItem[] = [];
  const z0 = boards[0]?.z ?? 0;
  const zShare = z0 / s.d;
  const haze = hazeAt(s, zShare);
  boards.forEach((b, i) => {
    const next = boards[i + 1];
    if (next) {
      const mid = (b.x + next.x) / 2;
      const half = Math.max(1, (next.x - b.x) * 0.13);
      const top = Math.min(b.h, next.h) * 0.94;
      out.push({
        look: true,
        x: mid,
        y: s.floorY,
        z: z0 - 3,
        h: top,
        draw: (g) => {
          const p = (x: number, y: number): number =>
            g.point([x, s.floorY + y, z0 - 3], 0, 0, GAP, 1, KIND.plain, haze);
          g.quad(p(mid - half, 0), p(mid + half, 0), p(mid + half, top), p(mid - half, top));
        },
      });
    }
    out.push({
      look: true,
      x: b.x,
      y: s.floorY,
      z: z0 + 0.5,
      h: b.h,
      draw: (g) =>
        card(
          g,
          s,
          `grain${i % 2}`,
          b.x + b.h * b.roll * 0.4,
          s.floorY + b.h * 0.02,
          z0 + 0.5,
          b.h * 0.78,
          {
            rgb: [b.lit, b.lit, b.lit],
            wide: 0.62,
            alpha: 0.85,
            sway: 0,
          },
        ),
    });
    // Moss gathers at the foot of some boards.
    if (i % Math.round(boards.length / (full ? COUNT.moss.full : COUNT.moss.low)) === 1)
      out.push({
        look: true,
        x: b.x,
        y: s.floorY,
        z: z0 + 1,
        h: b.h * 0.1,
        draw: (g) =>
          card(g, s, 'moss', b.x, s.floorY - 1, z0 + 1, b.h * (0.1 + 0.05 * hash2(i, 9, SEED)), {
            flip: i % 2 === 0,
            rgb: [1, 1.04, 0.95],
          }),
      });
  });
  // Weeds and grass at the foot, none quite alike.
  const n = full ? COUNT.weeds.full : COUNT.weeds.low;
  const from = boards[0]?.x ?? 0;
  const to = boards[boards.length - 1]?.x ?? 0;
  for (let i = 0; i < n; i++) {
    const x = from + (to - from) * ((i + hash2(i, 5, SEED)) / n);
    const z = z0 + (0.012 + 0.05 * hash2(i, 6, SEED)) * s.d;
    const h =
      ((s.tall ? SIZE.tuft.tall : SIZE.tuft.wide) * s.height * (0.9 + hash2(i, 7, SEED) * 0.9)) /
      (1 / (1 - z / s.d));
    const j = hash2(i, 8, SEED) - 0.5;
    out.push({
      look: true,
      x,
      y: s.floorY,
      z,
      h,
      draw: (g) =>
        card(g, s, `tuft${i % 3}`, x, s.floorY - 1, z, h, {
          rgb: [1 + j * 0.3, 1, 1 - j * 0.4],
          root: 0.68,
          tip: 1.1,
          sway: WIND.weed,
          phase: i,
          flip: i % 2 === 0,
        }),
      shade: (g) => contact(g, s, x, z, h * 0.5, 0.2),
    });
  }
  return out;
}
