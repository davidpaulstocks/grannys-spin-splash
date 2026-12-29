/** Stands up the ground look: tufts, flower beds, stones, leaves, a mushroom ring, a pot, trees behind the fence and a ragged hedge, the lawn's decals and the fence's extras. Everything is placed once by a seeded dice (the same garden every time) as items that join the stage's back-to-front list. */

import { FLOOR } from '../../diorama/diorama.data';
import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { dice } from '../../diorama/stageMotion';
import type { Builder } from '../../diorama/stageBuilder';
import { hedge, tree } from './crowns';
import { fenceItems, type WornBoard } from './fenceLook';
import { COUNT, SEED, SIZE, WIND } from './ground.data';
import { drifts, scatter, type Spot } from './groundRules';
import { card, contact, flatCard, type LookItem } from './lookDraw';

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** What the sideways share `x` and depth share `z` are, as real lengths. */
function real(s: Stage, x: number, z: number): { x: number; z: number; k: number } {
  const k = seenAt(z);
  return { x: (x * s.width) / 2 / k, z: z * s.d, k };
}

/** A seen height (a share of the view's height) as a real one at depth `k`. */
const heightOf = (s: Stage, share: number, k: number): number => (share * s.height) / k;

type Dice = () => number;

function plant(
  s: Stage,
  spot: Spot,
  name: string,
  share: number,
  r: Dice,
  o: { sway: number; root?: number; tip?: number; shade?: number },
): LookItem {
  const p = real(s, spot.x, spot.z);
  const h = heightOf(s, share, p.k);
  const j = r() - 0.5;
  const flip = r() > 0.5;
  const phase = r() * 6.28;
  return {
    look: true,
    x: p.x,
    y: s.floorY,
    z: p.z,
    h,
    draw: (b) =>
      card(b, s, name, p.x, s.floorY - 1, p.z, h, {
        rgb: [1 + j * 0.28, 1 + j * 0.06, 1 - j * 0.34],
        root: o.root ?? 0.74,
        tip: o.tip ?? 1.1,
        sway: o.sway,
        phase,
        flip,
      }),
    shade: (b) => contact(b, s, p.x, p.z, h * 0.42, o.shade ?? 0.24),
  };
}

const FLOWER_KINDS: readonly (readonly [string, number])[] = [
  ['lavender', 1.35],
  ['cosmos', 1],
  ['poppy', 1],
  ['corn', 0.85],
  ['daisy', 0.7],
  ['butter', 0.6],
];

/** The beds (a spot and a spread each): at the fence's corners and drifts on the lawn's sides. */
const BEDS: readonly (readonly [number, number, number])[] = [
  [-0.98, -1.3, 0.2],
  [-0.5, -1.46, 0.16],
  [0.55, -1.42, 0.16],
  [0.98, -1.26, 0.2],
  [-0.86, -0.52, 0.14],
  [0.9, -0.3, 0.12],
  [-0.78, 0.12, 0.12],
  [0.8, 0.22, 0.1],
];

/** Trees behind the fence: sideways share, how far behind it, and a scale. */
const SIDE_TREES: readonly (readonly [number, number, number])[] = [
  [-0.86, -0.4, 1],
  [0.9, -0.45, 0.85],
];

export function groundItems(s: Stage, full: boolean, boards: readonly WornBoard[]): LookItem[] {
  const r = dice(SEED);
  const out: LookItem[] = [];
  const fz = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const pick = (n: { full: number; low: number }): number => (full ? n.full : n.low);
  const size = (v: { tall: number; wide: number }): number => (s.tall ? v.tall : v.wide);

  // Grass tufts over the lawn, thicker toward the fence and the sides.
  for (const spot of drifts(r, pick(COUNT.tufts), 5, 0.1, [-1.25, 1.25], [fz + 0.1, 0.3]))
    out.push(
      plant(
        s,
        spot,
        `tuft${Math.floor(r() * 3)}`,
        size(SIZE.tuft) * lerp(0.6, 1.4, r()) * (1 - 0.45 * Math.max(0, spot.z)),
        r,
        { sway: WIND.tuft },
      ),
    );

  // Flowers in beds, in three heights.
  const per = Math.ceil(pick(COUNT.flowers) / BEDS.length);
  for (const [bx, bz, spread] of BEDS)
    for (const spot of scatter(
      r,
      per,
      [bx - spread, bx + spread],
      [bz - spread * 0.5, bz + spread * 0.5],
    )) {
      const [name, k] =
        FLOWER_KINDS[Math.floor(r() * FLOWER_KINDS.length)] ?? (['daisy', 0.7] as const);
      out.push(
        plant(s, spot, name, size(SIZE.flower) * k * lerp(0.75, 1.2, r()), r, {
          sway: WIND.flower,
          root: 0.82,
          shade: 0.2,
        }),
      );
    }

  // Stones at the beds' edges and a few alone, half sunk.
  for (const spot of scatter(r, pick(COUNT.stones), [-1.2, 1.2], [fz + 0.2, 0.4]))
    out.push(
      plant(s, spot, `stone${Math.floor(r() * 3)}`, size(SIZE.stone) * lerp(0.7, 1.5, r()), r, {
        sway: 0,
        root: 0.95,
        tip: 1,
        shade: 0.34,
      }),
    );

  // A ring of toadstools and a pot of flowers at the lawn's side.
  const ring: Spot = { x: -0.8, z: -0.12 };
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283;
    out.push(
      plant(
        s,
        { x: ring.x + Math.cos(a) * 0.11, z: ring.z + Math.sin(a) * 0.06 },
        'mush',
        size(SIZE.mushroom) * lerp(0.8, 1.2, r()),
        r,
        { sway: 0, root: 0.9, tip: 1 },
      ),
    );
  }
  out.push(
    plant(s, { x: -1.02, z: -0.62 }, 'pot', size(SIZE.stone) * 3.2, r, {
      sway: 0.25,
      root: 0.9,
      tip: 1,
      shade: 0.3,
    }),
  );

  // Fallen leaves, twigs and tiny daisies lie flat on the lawn.
  const flat = (
    name: string,
    spots: readonly Spot[],
    share: number,
    tint: readonly number[],
  ): void => {
    for (const spot of spots) {
      const p = real(s, spot.x, spot.z);
      const w = heightOf(s, share, p.k) * lerp(0.7, 1.4, r());
      const rot = (r() - 0.5) * 3.2;
      const flip = r() > 0.5;
      out.push({
        look: true,
        x: p.x,
        y: s.floorY,
        z: p.z,
        h: 0,
        draw: (b) => flatCard(b, s, name, p.x, p.z, w, rot, { rgb: tint, flip }),
      });
    }
  };
  for (let i = 0; i < 2; i++)
    flat(
      `fallen${i}`,
      scatter(r, pick(COUNT.leaves) / 2, [-1.2, 1.2], [fz + 0.2, 0.45]),
      size(SIZE.leaf) * 2.2,
      [1, 1, 1],
    );
  flat(
    'twig',
    scatter(r, pick(COUNT.twigs), [-1.15, 1.15], [fz + 0.3, 0.4]),
    size(SIZE.leaf) * 4.5,
    [0.95, 0.92, 0.9],
  );
  flat(
    'daisyDot',
    scatter(r, pick(COUNT.daisies), [-1.2, 1.2], [fz + 0.15, 0.5], 0.9),
    size(SIZE.leaf) * 0.9,
    [1, 1, 1],
  );

  // Trees behind the fence, their crowns over it, and a ragged hedge at its foot in two places.
  for (const [tx, back, k] of SIDE_TREES) {
    const p = real(s, tx, fz + back * (fz < 0 ? 1 : -1) * 0.5);
    const h = heightOf(s, size(SIZE.tree) * k, p.k);
    out.push({
      look: true,
      x: p.x,
      y: s.floorY,
      z: p.z,
      h,
      draw: (b) => tree(b, s, p.x, p.z, h, dice(SEED + Math.round(tx * 10)), full),
    });
  }
  for (const hx of [-0.7, 0.72]) {
    const p = real(s, hx, fz + 0.07);
    const h = heightOf(s, size(SIZE.hedge), p.k);
    out.push({
      look: true,
      x: p.x,
      y: s.floorY,
      z: p.z,
      h,
      draw: (b) =>
        hedge(b, s, p.x, p.z, (s.width * 0.3) / p.k, h, dice(SEED + Math.round(hx * 7)), full),
    });
  }

  out.push(...fenceItems(s, boards, full));
  return out;
}

/** Soft patches on the lawn itself: a worn path from the fence toward the stones, damp spots, clover. They lie before everything that stands. */
export function groundDecals(b: Builder, s: Stage, full: boolean): void {
  const r = dice(SEED + 5);
  const fz = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const n = full ? COUNT.decals.full : COUNT.decals.low;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const z = lerp(fz + 0.15, 0.42, t);
    const p = real(s, -0.3 + 0.42 * t ** 1.4 + (r() - 0.5) * 0.04, z);
    flatCard(b, s, 'patchPath', p.x, p.z, (0.6 * s.width) / 2 / p.k, (r() - 0.5) * 0.5, {
      alpha: 0.8,
      flip: i % 2 === 0,
    });
  }
  for (const [x, z, name, w] of [
    [-0.78, -0.82, 'patchDamp', 0.34],
    [0.82, -0.7, 'patchDamp', 0.3],
    [0.7, 0.05, 'patchClover', 0.34],
    [-0.9, 0.28, 'patchClover', 0.3],
    [0.3, -1.15, 'patchClover', 0.3],
  ] as const) {
    const p = real(s, x, z);
    flatCard(b, s, name, p.x, p.z, (w * s.width) / p.k, r() * 0.6 - 0.3, {
      alpha: name === 'patchDamp' ? 0.75 : 0.9,
    });
  }
}
