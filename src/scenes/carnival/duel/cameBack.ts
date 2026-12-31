/** What his own thing does on his face when it comes back (pure, unit-tested; package D7): five ways, each a second or less, the same picture he threw. */

import type { CameBackId } from '../ammo/ammo.types';

export interface CameBackPose {
  /** From his weak point, in sizes of the thing. */
  readonly dx: number;
  readonly dy: number;
  /** Its width and height against its thrown size. */
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  readonly alpha: number;
}

/** How long each lasts, ms. */
export const CAME_BACK_MS: Readonly<Record<CameBackId, number>> = {
  splat: 520,
  stick: 1000,
  bounce: 760,
  drop: 900,
  orbit: 1300,
};
/** Bits of his own thing that burst out with it. */
export const CAME_BACK_BITS: Readonly<Record<CameBackId, number>> = {
  splat: 14,
  stick: 6,
  bounce: 5,
  drop: 5,
  orbit: 5,
};
/** It fades over this last share of its time. */
const FADE_FROM = 0.8;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Where it is `ms` after landing, `side` -1 or 1; null when it has gone. */
export function cameBackAt(how: CameBackId, ms: number, side: number): CameBackPose | null {
  const k = ms / CAME_BACK_MS[how];
  if (k < 0 || k >= 1) return null;
  const alpha = clamp01((1 - k) / (1 - FADE_FROM));
  if (how === 'splat') {
    // Flat across his face at once, wider and thinner as it goes.
    const o = 1 - (1 - k) ** 3;
    return { dx: 0, dy: 0.25 * k, sx: 1 + 0.9 * o, sy: 1 - 0.45 * o, rot: 0, alpha: 1 - k * k };
  }
  if (how === 'stick') {
    // Stuck on his brow, wobbling, then it slides off.
    const slide = clamp01((k - 0.6) / 0.4) ** 2;
    const shake = Math.sin(ms / 28) * 0.16 * (1 - clamp01(k / 0.6));
    return {
      dx: 0.35 * side,
      dy: -0.5 + 1.5 * slide,
      sx: 0.8,
      sy: 0.8,
      rot: shake + 0.5 * side * slide,
      alpha,
    };
  }
  if (how === 'bounce') {
    // Up off his head and away to one side.
    const dy = -3.4 * k + 5 * k * k - 0.2;
    return { dx: 1.7 * side * k, dy, sx: 0.8, sy: 0.8, rot: side * k * 9, alpha };
  }
  if (how === 'drop') {
    // It hangs on his head, then falls down round him.
    const f = clamp01((k - 0.25) / 0.75) ** 2;
    return {
      dx: 0,
      dy: -0.65 + 2.3 * f,
      sx: 1.15,
      sy: 1.15 - 0.35 * clamp01(k * 4),
      rot: side * 0.18 * Math.sin(k * 14),
      alpha,
    };
  }
  // Round his head, small behind him and large in front, in place of the stars.
  const a = k * Math.PI * 4;
  const near = 0.62 + 0.14 * Math.sin(a);
  return {
    dx: 1.15 * Math.cos(a) * side,
    dy: -0.75 + 0.28 * Math.sin(a),
    sx: near,
    sy: near,
    rot: 0.3 * Math.sin(a),
    alpha,
  };
}
