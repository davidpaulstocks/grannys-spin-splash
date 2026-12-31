/** When and where the moon base's moving things are (pure, unit-tested). */

import { STARS, STRIP } from './space.data';

const TAU = Math.PI * 2;
const frac = (v: number): number => v - Math.floor(v);
/** A steady number from 0 to 1 for thing `i`. */
export const chance = (i: number, salt = 0): number => frac(Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453);

/** Star `i` of the field: across (-1 to 1), up (0 to 1), how big and how bright at `t`. It never goes out. */
export function starAt(i: number, t: number): { x: number; up: number; size: number; a: number } {
  const beat = 0.5 + 0.5 * Math.sin(t * (0.7 + 1.6 * chance(i, 1)) + chance(i, 2) * TAU);
  return { x: chance(i, 3) * 2 - 1, up: chance(i, 4), size: 0.5 + chance(i, 5) ** 2, a: 0.35 + 0.65 * beat ** 2 };
}

/** The shooting star at `t`: how far along its line (0 to 1), where the line begins, and how much of it shows; `null` between two. */
export function shootingAt(t: number): { k: number; x: number; up: number; a: number; way: number } | null {
  const n = Math.floor(t / STARS.shoot.everyS);
  const k = (t - n * STARS.shoot.everyS) / STARS.shoot.forS;
  if (k >= 1 || k < 0) return null;
  const way = chance(n, 6) < 0.5 ? -1 : 1;
  return { k, x: way * -(0.2 + 0.7 * chance(n, 7)), up: 0.55 + 0.4 * chance(n, 8), a: Math.sin(k * Math.PI), way };
}

/** Lamp pair `i` of `n` along the strip at `t` (0 unlit, 1 full): a light runs from the eye to the hills, over and over; none is ever quite dark. */
export function lampAt(i: number, n: number, t: number): number {
  const d = frac(t / STRIP.lamp.runS - i / n);
  return 0.35 + 0.65 * Math.max(0, 1 - d * 3);
}

/** Something that crosses the view and rests: -1 to 1 on its way, `null` out of sight. */
export function crossing(t: number, crossS: number, restS: number): number | null {
  const k = (t % (crossS + restS)) / crossS;
  return k >= 1 ? null : k * 2 - 1;
}

/** Puff `i` of `n` from under the rocket: how far out (0 to 1), its size and how much of it shows. */
export function puffAt(i: number, n: number, t: number, lifeS: number): { out: number; way: number; size: number; a: number } {
  const k = frac(t / lifeS + i / n);
  return { out: 1 - (1 - k) ** 2, way: i % 2 ? 1 : -1, size: 0.5 + k, a: 0.6 * (1 - k) * Math.min(1, k * 6) };
}
