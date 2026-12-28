/** The stage's moving extras: foreground grass blades that sway, pollen and dust drifting up through the sunbeams, and a few leaves falling. Their paths are the shader's (it reads the time); here they are only placed, from a seeded dice so the same stage stands the same every time. */

import { seenAt, type Stage } from './dioramaRules';
import { MOTION } from './props.data';
import { Builder } from './stageBuilder';
import { KIND } from './stageMaterial';

/** A small repeatable dice. */
export function dice(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r: () => number, [a, b]: readonly [number, number]): number => a + (b - a) * r();

/** Blades of grass in front of everything, thick at the two sides and thin in the middle where the launcher stands. Each is drawn twice, an ink one a little wider under the green one. */
export function blades(b: Builder, s: Stage): void {
  const r = dice(7);
  const m = MOTION.blades;
  for (let i = 0; i < m.count; i++) {
    const z = between(r, m.z);
    const k = seenAt(z);
    // More toward the sides: the middle's thinned by squaring a signed draw.
    const u = r() * 2 - 1;
    const x = (Math.sign(u) * (0.2 + 0.8 * Math.abs(u) ** 0.7) * m.half * s.width) / 2 / k;
    const h = (between(r, m.rise) * s.height) / k;
    const w = h * between(r, [0.09, 0.14]);
    const lean = (r() - 0.5) * h * 0.28;
    const phase = r() * 6.283;
    const c = MOTION.bladeColours[i % MOTION.bladeColours.length] ?? [0.3, 0.55, 0.3];
    for (const [grow, rgb, back] of [
      [1.55, MOTION.bladeInk, 0.4],
      [1, c, 0],
    ] as const) {
      const hw = (w / 2) * grow;
      const y0 = s.floorY - h * 0.04 * back;
      const zz = z * s.d + back * 4;
      const p = (px: number, py: number, sway: number): number =>
        b.point([x + px, y0 + py, zz], 0, 0, rgb, 1, KIND.blade, 0, sway, phase);
      const base = [p(-hw, 0, 0), p(hw, 0, 0)];
      const mid = [
        p(-hw * 0.72 + lean * 0.35, h * 0.52, 0.45),
        p(hw * 0.72 + lean * 0.35, h * 0.52, 0.45),
      ];
      const tip = p(lean + hw * 0.1, h * grow * 0.98 + h * 0.02 * back, 1);
      const [b0 = 0, b1 = 0] = base;
      const [m0 = 0, m1 = 0] = mid;
      b.quad(b0, b1, m1, m0);
      b.index.push(m0, m1, tip);
    }
  }
}

/** Specks of pollen and dust (small, pale gold), and a few leaves (a green or autumn oval), each at its own depth. The shader lifts the specks, lets the leaves fall and wraps both round the stage. */
export function drifters(b: Builder, s: Stage): void {
  const r = dice(23);
  const put = (
    kind: number,
    n: number,
    z: readonly [number, number],
    size: readonly [number, number],
    colour: (i: number) => readonly number[],
    alpha: (i: number) => number,
  ): void => {
    for (let i = 0; i < n; i++) {
      const zz = between(r, z) * s.d;
      const k = seenAt(zz / s.d);
      const x = (r() * 2 - 1) * (s.width / 2 / k) * 1.1;
      const y = s.floorY + r() * (s.height / k) * 0.9;
      const seed = r();
      const px = between(r, size) * (1 + zz / s.d / 4);
      const q = (u: number, v: number): number =>
        b.point([x, y, zz], u, v, colour(i), alpha(i), kind, 0, px, seed * 6.283);
      b.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1));
    }
  };
  const m = MOTION;
  put(
    KIND.mote,
    m.motes.count,
    m.motes.z,
    m.motes.size,
    () => m.moteColour,
    (i) => 0.45 + 0.4 * ((i * 0.37) % 1),
  );
  put(
    KIND.leaf,
    m.leaves.count,
    m.leaves.z,
    m.leaves.size,
    (i) => m.leafColours[i % m.leafColours.length] ?? m.moteColour,
    () => 0.95,
  );
}
