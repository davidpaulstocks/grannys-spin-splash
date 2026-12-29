/** The stage's moving extras: foreground grass blades that sway, pollen and dust drifting up through the sunbeams, and a few leaves falling. Their paths are the shader's (it reads the time); here they are only placed, from a seeded dice so the same stage stands the same every time. */

import { seenAt, type Stage } from './dioramaRules';
import { MOTION } from './props.data';
import { Builder } from './stageBuilder';
import { activeKit } from '../worlds/stageKit';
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

/** How deep the lawn meets the foot of the screen for the eye at rest: a blade standing nearer than this has its root out of sight. */
export function footShare(s: Stage): number {
  const k = (s.height / 2 + s.eyeY) / Math.max(1, s.eyeY - s.floorY);
  return 1 - 1 / Math.max(1.05, k);
}

/** Blades of grass in front of everything, thick at the two sides and thin in the middle where the launcher stands, each rooted under the screen's foot. A blade is a curved, tapering ribbon, drawn twice: an ink one a little wider under the green one. */
export function blades(b: Builder, s: Stage): void {
  const r = dice(7);
  const m = MOTION.blades;
  const foot = footShare(s) + m.rootUnder;
  const depths = Array.from({ length: m.count }, () => foot + r() * m.deep).sort((p, q) => p - q);
  depths.forEach((z, i) => {
    const k = seenAt(z);
    // More toward the sides: the middle's thinned by squaring a signed draw.
    const u = r() * 2 - 1;
    const side = m.clear + (1 - m.clear) * Math.abs(u) ** 0.7;
    const x = (Math.sign(u) * side * m.half * s.width) / 2 / k;
    const h = (between(r, m.rise) * (0.55 + 0.45 * side) * s.height) / k;
    const w = h * between(r, m.wide);
    const lean = (Math.sign(u) * 0.12 + (r() - 0.5) * 0.5) * h;
    const phase = r() * 6.283;
    const c = MOTION.bladeColours[i % MOTION.bladeColours.length] ?? [0.3, 0.55, 0.3];
    const ink = m.inkPx * (s.height / 1280);
    ribbon(b, [x, s.floorY, z * s.d - 1], h + ink * 1.6, w / 2 + ink, lean, phase, MOTION.bladeInk);
    ribbon(b, [x, s.floorY, z * s.d], h, w / 2, lean, phase, c);
  });
}

/** One curved blade: dark at the root, lit toward the tip. */
function ribbon(
  b: Builder,
  [x, y, z]: readonly [number, number, number],
  h: number,
  hw: number,
  lean: number,
  phase: number,
  rgb: readonly number[],
): void {
  const n = MOTION.blades.rows;
  let last: [number, number] | null = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const half = hw * (1 - t ** 1.7) * (0.8 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.4)));
    const lit = rgb === MOTION.bladeInk ? 1 : 0.72 + 0.42 * t;
    const tint = rgb.map((v) => v * lit);
    const p = (px: number): number =>
      b.point([x + lean * t * t + px, y + h * t, z], 0, 0, tint, 1, KIND.blade, 0, t ** 1.5, phase);
    const now: [number, number] = [p(-half), p(half)];
    if (last) b.quad(last[0], last[1], now[1], now[0]);
    last = now;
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
  if (activeKit().leaves)
    put(
      KIND.leaf,
      m.leaves.count,
      m.leaves.z,
      m.leaves.size,
      (i) => m.leafColours[i % m.leafColours.length] ?? m.moteColour,
      () => 0.95,
    );
}
