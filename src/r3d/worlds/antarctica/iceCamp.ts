/** The camp: the red hut on its legs under a roof of snow, its windows lit, its flag and its smoke, and the things left standing about on the ice. */

import type { Stage } from '../../diorama/dioramaRules';
import { HUT, THINGS_TALL, THINGS_WIDE } from './antarctica.data';
import type { P3 } from './Cards';
import { far, lightOn, pick, stand, tallAt, xAt } from './iceKit';
import type { Item } from './iceLand';
import { lampAt } from './iceRules';

/** The hut's own lengths for this view, px: its front wall stands at `z`, its middle at `x`. */
export function hutAt(s: Stage): {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly w: number;
  readonly deep: number;
  readonly side: 1 | -1;
} {
  const p = pick(s, HUT);
  const h = tallAt(s, p.h, p.z);
  // The side wall that is seen is the one toward the middle of the view.
  return {
    x: xAt(s, p.x, p.z),
    z: p.z * s.d,
    h,
    w: h * HUT.half,
    deep: h * HUT.deep,
    side: p.x > 0 ? -1 : 1,
  };
}

function hut(s: Stage): Item {
  const { x, z, h, w, deep, side } = hutAt(s);
  const [f, b] = [z, z - deep];
  const y = (k: number): number => s.floorY + h * k;
  const dim = far(z / s.d, 1);
  const lit = (k: number): readonly number[] => dim.map((v) => v * k);
  const [lo, eave, top] = [HUT.legs, HUT.eaves, 0.94];
  const o = HUT.over * h;
  return {
    z: z / s.d,
    draw: (c, t) => {
      const glow = lampAt(t);
      for (const [lx, lz] of [
        [-0.86, b],
        [0.86, b],
        [-0.86, f],
        [0, f],
        [0.86, f],
      ] as const)
        c.put(
          'pole',
          [
            [x + lx * w - 4, y(lo + 0.04), lz],
            [x + lx * w + 4, y(lo + 0.04), lz],
            [x + lx * w + 4, y(0), lz],
            [x + lx * w - 4, y(0), lz],
          ],
          { rgb: lit(0.6) },
        );
      const sx = x + side * w;
      const wall = (
        k0: number,
        k1: number,
        y1: number,
        y0: number,
        out = 0,
      ): readonly [P3, P3, P3, P3] => {
        const at = (k: number): number => (side < 0 ? b + (f - b) * k : f + (b - f) * k);
        return [
          [sx + side * out, y(y1), at(k0)],
          [sx + side * out, y(y1), at(k1)],
          [sx + side * out, y(y0), at(k1)],
          [sx + side * out, y(y0), at(k0)],
        ];
      };
      c.put('wall', wall(0, 1, eave + 0.02, lo), { rgb: lit(0.68) });
      c.put('window', wall(0.34, 0.66, 0.5, 0.24, 1), { rgb: [1.05 * glow, glow, 0.95 * glow] });
      // The front: planks, the gable over them, the door and a window.
      c.put(
        'wall',
        [
          [x - w, y(eave), f],
          [x + w, y(eave), f],
          [x + w, y(lo), f],
          [x - w, y(lo), f],
        ],
        { rgb: lit(1.04) },
      );
      c.put(
        'plank',
        [
          [x, y(top), f],
          [x, y(top), f],
          [x + w, y(eave), f],
          [x - w, y(eave), f],
        ],
        { rgb: lit(0.98) },
      );
      const front = (
        id: 'door' | 'window',
        cx: number,
        half: number,
        y1: number,
        y0: number,
        rgb: readonly number[],
      ): void =>
        c.put(
          id,
          [
            [x + cx * w - half, y(y1), f + 1],
            [x + cx * w + half, y(y1), f + 1],
            [x + cx * w + half, y(y0), f + 1],
            [x + cx * w - half, y(y0), f + 1],
          ],
          { rgb },
        );
      front('door', 0.42, h * 0.13, 0.53, lo, lit(1.02));
      front('window', -0.42, h * 0.145, 0.52, 0.24, [1.06 * glow, glow, 0.95 * glow]);
      front('window', 0, h * 0.07, 0.8, 0.67, [1.06 * glow, glow, 0.95 * glow]);
      c.put(
        'plank',
        [
          [x + 0.1 * w, y(lo), f + h * 0.02],
          [x + 0.74 * w, y(lo), f + h * 0.02],
          [x + 0.8 * w, y(0), f + h * 0.2],
          [x + 0.06 * w, y(0), f + h * 0.2],
        ],
        { rgb: lit(0.6) },
      );
      // The roof: a slab of snow on each slope, icicles on its eaves, its thick white edge to the front.
      const slope = (d: 1 | -1, rgb: readonly number[]): void => {
        const ex = x + d * (w + o);
        const ey = y(eave - 0.05);
        const near = f + o;
        const back = b - o * 0.5;
        const [l, r] = d < 0 ? [back, near] : [near, back];
        const corners: readonly [P3, P3, P3, P3] = [
          [x, y(1), l],
          [x, y(1), r],
          [ex, ey, r],
          [ex, ey, l],
        ];
        if (lightOn(corners[0], corners[1], corners[3], [0, s.eyeY, s.d]).seen)
          c.put('roof', corners, { rgb });
        const [q0, q1]: [P3, P3] = [
          [x, y(1), near],
          [ex, ey, near],
        ];
        const drop = h * 0.09;
        const four: readonly [P3, P3, P3, P3] =
          d < 0
            ? [q1, q0, [q0[0], q0[1] - drop, near], [q1[0], q1[1] - drop, near]]
            : [q0, q1, [q1[0], q1[1] - drop, near], [q0[0], q0[1] - drop, near]];
        c.put('snow', four, { rgb: lit(1.06), rows: [0, 0.2] });
      };
      slope(side < 0 ? 1 : -1, lit(0.8));
      slope(side < 0 ? -1 : 1, lit(1.04));
      c.put(
        'chimney',
        [
          [x + 0.3 * w, y(1.14), f - deep * 0.4],
          [x + 0.56 * w, y(1.14), f - deep * 0.4],
          [x + 0.56 * w, y(0.82), f - deep * 0.4],
          [x + 0.3 * w, y(0.82), f - deep * 0.4],
        ],
        { rgb: lit(1) },
      );
      for (const [cx, cy, k] of [
        [-0.42, 0.38, 0.5],
        [0, 0.735, 0.26],
      ] as const)
        c.put(
          'glow',
          [
            [x + cx * w - h * k, y(cy + k), f + 2],
            [x + cx * w + h * k, y(cy + k), f + 2],
            [x + cx * w + h * k, y(cy - k), f + 2],
            [x + cx * w - h * k, y(cy - k), f + 2],
          ],
          { a: 0.4 * glow },
        );
    },
  };
}

/** The smoke off the hut's chimney, bent over by the wind. */
export function smoke(s: Stage): Item {
  const { x, z, h, w, deep } = hutAt(s);
  return {
    z: z / s.d + 0.0001,
    draw: (c, t) => {
      for (let i = 0; i < 6; i++) {
        const p = (t * 0.16 + i / 6) % 1;
        const r = h * (0.05 + 0.13 * p);
        stand(
          c,
          'puff',
          x + 0.43 * w - p * p * h * 0.8,
          s.floorY + h * (1.1 + p * 0.5),
          z - deep * 0.4,
          r * 2,
          { a: 0.5 * Math.sin(p * Math.PI) },
          p * 0.6,
        );
      }
    },
  };
}

/** The crew's flag beside the hut: a mast and a cloth in strips, each a beat behind the last. */
function flag(s: Stage): Item {
  const { x, z, h, w } = hutAt(s);
  const g = HUT.flag;
  const px = x + g.x * w * 1.3;
  const pz = z + h * 0.2;
  const tall = g.h * h;
  const cloth = g.cloth * h;
  const long = cloth * 1.5;
  const parts = g.parts;
  return {
    z: pz / s.d,
    draw: (c, t) => {
      stand(c, 'pole', px, s.floorY, pz, tall);
      const at = (i: number): readonly [number, number] => {
        const k = i / parts;
        return [
          px - k * long * (0.94 + 0.05 * Math.sin(t * 2)),
          s.floorY + tall * 0.985 + g.wave * cloth * 2 * k * Math.sin(k * 5 - t * 5),
        ];
      };
      for (let i = 0; i < parts; i++) {
        const [[x0, y0], [x1, y1]] = [at(i), at(i + 1)];
        const lit = 0.96 + 0.14 * Math.sin((i / parts) * 5 - t * 5 + 0.8);
        c.put(
          'flag',
          [
            [x1, y1, pz],
            [x0, y0, pz],
            [x0, y0 - cloth, pz],
            [x1, y1 - cloth, pz],
          ],
          { cut: [1 - (i + 1) / parts, 1 - i / parts], rgb: [lit, lit, lit] },
        );
      }
    },
  };
}

/** Everything of the camp for this view. */
export function campItems(s: Stage, low: boolean): readonly Item[] {
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => !p.flat && !(low && p.extra))
    .map(
      (p): Item => ({
        z: p.z,
        draw: (c, t) => {
          const h = tallAt(s, p.h, p.z);
          const x = xAt(s, p.x, p.z);
          stand(c, p.prop, x, s.floorY, p.z * s.d, h, {
            rgb: far(p.z),
            ...(p.flip ? { flip: true } : {}),
          });
          if (p.prop === 'lamp')
            stand(c, 'glow', x, s.floorY + h * 0.5, p.z * s.d + 1, h * 0.76, {
              a: 0.62 * lampAt(t, 2),
            });
        },
      }),
    );
  return [hut(s), flag(s), smoke(s), ...things];
}
