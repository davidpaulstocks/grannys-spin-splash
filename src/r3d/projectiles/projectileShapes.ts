/** The eight shots' bodies, modelled on the painted ammunition (`public/sprites/launchers/ammo/`), and the three bits. */

import { BufferGeometry, OctahedronGeometry, SphereGeometry } from 'three';

import type { BitShape, ProjectileId } from './projectile.types';
import { ShapeKit } from './shapeKit';

const BLUE = 0x4db3e5;
const BLUE_LT = 0x8fd3f3;
const BLUE_DK = 0x2f86bd;
const GOLD = 0xe9a93a;
const PINK = 0xf0799f;
const PAPER = 0xfbf8ec;
const FOLD = 0xc5cbe0;
const FILM = [0xf7dcef, 0xe9edfa, 0xd9f3ee, 0xfbf3d4, 0xf9e0e6] as const;

/** Down a round body: (y, radius), a ring every 20 degrees. */
const BALL = [20, 40, 60, 80, 100, 120, 140, 160].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)] as const;
});
const BALLOON = [
  [1.02, 0.28],
  [0.88, 0.58],
  [0.64, 0.83],
  [0.32, 0.97],
  [-0.02, 1],
  [-0.36, 0.89],
  [-0.66, 0.62],
  [-0.87, 0.3],
] as const;

/** A water balloon's tied neck. */
const knot = (k: ShapeKit, y: number, size: number, colour: number): ShapeKit =>
  k.turned(
    y,
    [
      [y - size * 0.2, size * 0.42],
      [y - size * 0.5, size * 0.3],
      [y - size * 0.95, size * 0.8],
      [y - size * 1.1, size * 0.72],
    ],
    y - size * 0.95,
    colour,
    1,
    8,
  );

const BUILD: Readonly<Record<ProjectileId, () => ShapeKit>> = {
  shark_balloon: () =>
    knot(
      new ShapeKit().turned(1.06, BALLOON, -1, (i) => (i < 2 ? BLUE_LT : BLUE)),
      -0.94,
      0.4,
      BLUE_DK,
    ).blade(
      [
        [0.8, 0.3],
        [1.3, -0.12],
        [1.52, -0.5],
        [1.2, -0.42],
        [0.76, -0.5],
      ],
      1.25,
      0.14,
      BLUE_DK,
    ),
  bubble: () =>
    new ShapeKit().turned(
      1,
      BALL,
      -1,
      (i, t) => FILM[(i + Math.floor(t * 4) * 2) % FILM.length] as number,
      1,
      14,
    ),
  water_rocket: () => {
    const k = new ShapeKit()
      .turned(
        1.7,
        [
          [1.45, 0.2],
          [1.1, 0.4],
          [0.82, 0.46],
          [0.74, 0.44],
        ],
        0.74,
        GOLD,
        0,
      )
      .turned(
        0.84,
        [
          [0.8, 0.42],
          [0.4, 0.44],
          [0.1, 0.44],
          [-0.8, 0.44],
          [-1, 0.36],
        ],
        -1.02,
        (i) => (i < 3 ? BLUE_LT : BLUE),
      )
      .turned(
        -0.9,
        [
          [-0.94, 0.3],
          [-1.16, 0.34],
          [-1.2, 0.24],
        ],
        -1.1,
        GOLD,
        0,
        8,
      );
    for (let i = 0; i < 3; i++)
      k.blade(
        [
          [0.38, -0.3],
          [0.92, -0.86],
          [0.96, -1.3],
          [0.38, -1],
        ],
        (i * Math.PI * 2) / 3 + Math.PI / 2,
        0.1,
        PINK,
      );
    return k;
  },
  slime_blob: () =>
    new ShapeKit()
      .turned(
        1,
        [
          [0.92, 0.4],
          [0.68, 0.76],
          [0.3, 0.96],
          [-0.1, 0.96],
          [-0.5, 0.78],
          [-0.82, 0.42],
        ],
        -0.95,
        (i) => (i < 3 ? 0xc2f07c : i < 5 ? 0x86d63c : 0x5fb32a),
      )
      .tail([0.5, -0.4, 0.15], [0.62, -1.75, 0.1], 0.36, 0.2, 0x86d63c)
      .tail([-0.1, -0.5, 0.3], [-0.12, -2.15, 0.2], 0.4, 0.23, 0x86d63c)
      .tail([-0.6, -0.3, 0], [-0.78, -1.5, 0.05], 0.32, 0.18, 0x5fb32a),
  snow_balloon: () =>
    knot(
      new ShapeKit().turned(
        0.98,
        [
          [0.9, 0.42],
          [0.66, 0.82],
          [0.3, 1.08],
          [-0.05, 1.14],
          [-0.42, 0.98],
          [-0.7, 0.56],
          [-0.86, 0.24],
        ],
        -0.92,
        // A frosted nose that drips in points over the ice blue.
        (i, t) =>
          i < 3 || (i === 3 && Math.round(t * 12) % 2 === 0)
            ? 0xffffff
            : i < 6
              ? 0xa9daf0
              : 0x7cc2e4,
      ),
      -0.86,
      0.46,
      0x7cc2e4,
    ),
  jelly: () =>
    new ShapeKit().turned(
      1.05,
      [
        [0.96, 0.42],
        [0.72, 0.78],
        [0.34, 0.98],
        [-0.06, 0.94],
        [-0.42, 0.7],
        [-0.74, 0.52],
        [-1.02, 0.48],
        [-1.24, 0.3],
      ],
      -1.32,
      (i) => (i < 3 ? 0xaeeac2 : i < 6 ? 0x6fcf9f : 0x4bb088),
    ),
  paper_dart: () =>
    knot(
      new ShapeKit().turned(
        1.5,
        BALL.map(([y, r]) => [0.95 + y * 0.55, r * 0.55] as const),
        0.4,
        (i) => (i < 3 ? BLUE_LT : BLUE),
        1,
        10,
      ),
      0.44,
      0.24,
      BLUE_DK,
    )
      .blade(
        [
          [0.05, 0.35],
          [1.05, -1.35],
          [0.62, -1.3],
          [0.05, -1.05],
        ],
        Math.PI / 2 - 0.25,
        0.06,
        PAPER,
      )
      .blade(
        [
          [0.05, 0.35],
          [1.05, -1.35],
          [0.62, -1.3],
          [0.05, -1.05],
        ],
        -Math.PI / 2 + 0.25,
        0.06,
        PAPER,
      )
      .blade(
        [
          [-0.04, 0.4],
          [0.5, -1.1],
          [-0.04, -1.2],
        ],
        Math.PI,
        0.08,
        FOLD,
      )
      .blade(
        [
          [-0.04, 0.4],
          [0.3, -0.95],
          [-0.04, -1.1],
        ],
        0,
        0.08,
        PAPER,
      ),
  water_planet: () =>
    new ShapeKit()
      .turned(
        0.98,
        BALL.map(([y, r]) => [y * 0.98, r * 0.98] as const),
        -0.98,
        (i) => (i < 3 ? BLUE_LT : i < 6 ? BLUE : BLUE_DK),
        1,
        14,
      )
      .hoop(1.5, 0.13, 0.32, (j) => (j < 3 ? 0xd9f3ff : BLUE_LT), 0.35),
};

export const buildProjectile = (id: ProjectileId): BufferGeometry => BUILD[id]().build();

export function buildBit(shape: BitShape): BufferGeometry {
  if (shape === 'chip') return new OctahedronGeometry(1, 0);
  if (shape === 'drop') return new SphereGeometry(1, 8, 6);
  return new ShapeKit()
    .blade(
      [
        [-0.8, -1],
        [0.9, -0.7],
        [0.6, 1],
        [-1, 0.6],
      ],
      0,
      0.16,
      0xffffff,
    )
    .build();
}
