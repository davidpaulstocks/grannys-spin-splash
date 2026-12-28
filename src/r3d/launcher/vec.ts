/** Small 3D sums for the pure pose rules, so they need no three.js. */

import type { P3 } from '../project';

export const add = (a: P3, b: P3): P3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub = (a: P3, b: P3): P3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const mul = (a: P3, k: number): P3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
export const mix = (a: P3, b: P3, k: number): P3 => add(a, mul(sub(b, a), k));
export const size = (a: P3): number => Math.hypot(a.x, a.y, a.z);

/** `p` turned about x, then y, then z (three.js's 'ZYX' order), radians. */
export function turn(p: P3, rx: number, ry: number, rz: number): P3 {
  const y1 = p.y * Math.cos(rx) - p.z * Math.sin(rx);
  const z1 = p.y * Math.sin(rx) + p.z * Math.cos(rx);
  const x2 = p.x * Math.cos(ry) + z1 * Math.sin(ry);
  const z2 = -p.x * Math.sin(ry) + z1 * Math.cos(ry);
  return {
    x: x2 * Math.cos(rz) - y1 * Math.sin(rz),
    y: x2 * Math.sin(rz) + y1 * Math.cos(rz),
    z: z2,
  };
}

/** A point on the curve from `a` to `b` pulled toward `m`. */
export function curve(a: P3, m: P3, b: P3, t: number): P3 {
  const u = 1 - t;
  return add(add(mul(a, u * u), mul(m, 2 * u * t)), mul(b, t * t));
}
