/** A timber house as real walls and a real roof: the painted gable to the eye, one long side going back, two slopes with deep eaves, a chimney (the chalet by the path, the hut on the rim). */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { AIR } from '../../diorama/diorama.data';
import type { House } from './mountains.data';
import { face, pick, plain, type P3 } from './mtKit';

export interface Housed {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The walls' height, half its width, its length, the ridge's height. */
  readonly h: number;
  readonly half: number;
  readonly long: number;
  readonly ridge: number;
  /** The top of the chimney. */
  readonly chimney: P3;
}

const EDGE: Rgb = [0.3, 0.2, 0.3];
const SNOW: Rgb = [0.98, 0.99, 1];
const STONE: Rgb = [0.72, 0.68, 0.74];

export function housed(s: Stage, p: House): Housed {
  const at = standAt(s, { x: pick(s, p.x), z: p.z, h: pick(s, p.h) });
  const ridge = at.h * (1 + p.gable);
  const half = (at.h * p.w) / 2;
  const chimney: P3 = [
    at.x - p.turn * half * 0.5,
    s.floorY + at.h * (1 + p.gable * 0.5) + at.h * 0.34,
    at.z - at.h * 0.5,
  ];
  return { x: at.x, y: s.floorY, z: at.z, h: at.h, half, long: at.h * p.long, ridge, chimney };
}

export function house(b: Builder, s: Stage, p: House): void {
  const g = housed(s, p);
  const haze = hazeAt(s, p.z) * 0.5;
  const eave = g.h * p.eave;
  const [front, back] = [g.z, g.z - g.long];
  const side = g.x + p.turn * g.half;
  blob(
    b,
    [g.x + g.h * 0.4, s.floorY + 0.4, g.z - g.long * 0.3],
    g.half * 1.7,
    g.long * 0.8,
    AIR.blob,
  );
  // The chimney stands behind the gable and the near slope, which are drawn over its foot.
  const [cx, cy, cz] = g.chimney;
  const cw = g.h * 0.13;
  const stack = (x0: number, x1: number, rgb: Rgb): void =>
    plain(
      b,
      [
        [x0, cy, cz],
        [x1, cy, cz],
        [x1, cy - g.h * 0.6, cz],
        [x0, cy - g.h * 0.6, cz],
      ],
      rgb,
      haze,
    );
  stack(cx - cw * 1.25, cx + cw * 1.25, EDGE);
  stack(cx - cw, cx + cw * 0.2, STONE);
  stack(
    cx + cw * 0.2,
    cx + cw,
    STONE.map((v) => v * 0.74),
  );
  // The long side that is seen, in its own shade.
  const wall = [
    [side, g.y + g.h, front],
    [side, g.y + g.h, back],
    [side, g.y, back],
    [side, g.y, front],
  ] as const;
  face(b, 'side', p.turn > 0 ? wall : [wall[1], wall[0], wall[3], wall[2]], 0.8, haze);
  // The far slope of the roof, then the front, then the near slope.
  const slope = (d: 1 | -1, out: number, up: number): readonly [P3, P3, P3, P3] => {
    const run = g.half + eave;
    const foot = g.y + g.h - (eave * (g.ridge - g.h)) / g.half + up;
    const [f, k] = [front + eave * 1.1 + out, back - out];
    return [
      [g.x, g.y + g.ridge + up, k],
      [g.x, g.y + g.ridge + up, f],
      [g.x + d * run, foot, f],
      [g.x + d * run, foot, k],
    ];
  };
  const gable = [
    [g.x - g.half, g.y + g.ridge, front],
    [g.x + g.half, g.y + g.ridge, front],
    [g.x + g.half, g.y, front],
    [g.x - g.half, g.y, front],
  ] as const;
  face(b, 'front', gable, 1.02, haze);
  for (const d of [-p.turn, p.turn] as const) {
    const lit = d < 0 ? 1.06 : 0.84;
    face(b, 'roof', slope(d as 1 | -1, 0, g.h * 0.05), lit, haze);
    if (p.snow) {
      const [a, c, e, f] = slope(d as 1 | -1, 0, g.h * 0.1);
      const mix = (m: P3, n: P3, k: number): P3 => [
        m[0] + (n[0] - m[0]) * k,
        m[1] + (n[1] - m[1]) * k,
        m[2] + (n[2] - m[2]) * k,
      ];
      plain(
        b,
        [a, c, mix(c, e, 0.78), mix(a, f, 0.7)],
        SNOW.map((v) => v * (d < 0 ? 1 : 0.86)),
        haze,
      );
    }
    // The board along the edge of the slope that meets the eye.
    const [, top, foot] = slope(d as 1 | -1, 0, g.h * 0.05);
    const t = g.h * 0.085;
    plain(
      b,
      [
        [top[0], top[1] + t * 0.4, top[2] + 0.3],
        [foot[0], foot[1] + t * 0.4, foot[2] + 0.3],
        [foot[0], foot[1] - t, foot[2] + 0.3],
        [top[0], top[1] - t * 1.1, top[2] + 0.3],
      ],
      EDGE,
      haze,
    );
    plain(
      b,
      [
        [top[0], top[1] + t * 0.16, top[2] + 0.5],
        [foot[0], foot[1] + t * 0.16, foot[2] + 0.5],
        [foot[0], foot[1] - t * 0.7, foot[2] + 0.5],
        [top[0], top[1] - t * 0.8, top[2] + 0.5],
      ],
      [0.95, 0.72, 0.42],
      haze,
    );
  }
}
