/** Pure sums of the Haunted House's stage (unit-tested): how a flame licks, the clouds that dim the moon, the clock's spook, and where the portraits look. */

import { LIFE } from './haunted.data';

export interface Flame {
  /** Its height and width against its rest, and its lean (radians). */
  readonly tall: number;
  readonly wide: number;
  readonly lean: number;
  /** How bright the light about it is, 0 to 1. */
  readonly light: number;
}

/** The `i`-th flame at `t` seconds: three waves that never fall in step, so no two flicker together. */
export function flameAt(i: number, t: number): Flame {
  const q = t * LIFE.flame.hz + i * 2.39;
  const [a, b, c] = [Math.sin(q), Math.sin(q * 1.73 + i), Math.sin(q * 0.37 + i * 1.3)];
  return {
    tall: 1 + 0.1 * a + 0.07 * b,
    wide: 1 - 0.07 * a + 0.04 * c,
    lean: 0.09 * b + 0.07 * c,
    light: Math.max(0, Math.min(1, 0.78 + 0.1 * a + 0.08 * b + 0.04 * c)),
  };
}

/** Where the `i`-th cloud's middle is at `t` seconds, in half-widths of the window: it drifts from past one side to past the other and round again. */
export function cloudX(i: number, t: number): number {
  const n = LIFE.cloud.crossS[i % 2] ?? 30;
  const k = (((t / n + i * 0.55) % 1) + 1) % 1;
  return -2.1 + 4.2 * k;
}

/** How much of the moonlight gets through at `t`: 1 with a clear moon, `LIFE.cloud.left` with a cloud square over it. */
export function moonlight(t: number): number {
  let over = 0;
  for (let i = 0; i < 2; i++) over = Math.max(over, Math.max(0, 1 - Math.abs(cloudX(i, t)) / 0.9));
  return 1 - (1 - LIFE.cloud.left) * Math.min(1, over * 1.4);
}

export interface Strike {
  /** How far out of the hood the spook is, 0 to 1, and its lean (radians). */
  readonly up: number;
  readonly lean: number;
}

/** The clock's spook `t` seconds into its turn: up with a bounce, a wave, and down like a shot. */
export function strikeAt(t: number): Strike {
  const n = LIFE.clock.forS;
  if (t < 0 || t >= n) return { up: 0, lean: 0 };
  const k = t / n;
  const rise = Math.min(1, k * 6);
  const up = rise * (1 + 0.16 * Math.sin(rise * Math.PI)) * Math.min(1, (1 - k) * 12);
  return { up, lean: 0.24 * Math.sin(t * 9) * up };
}

/** Which way an eye at (`x`, `y`) looks to see (`tx`, `ty`), both in px of the view with y down: its pupil's offset, right and up, never past the unit circle. */
export function gazeAt(x: number, y: number, tx: number, ty: number): readonly [number, number] {
  const [dx, dy] = [tx - x, y - ty];
  const d = Math.hypot(dx, dy);
  if (d < 1) return [0, 0];
  const k = Math.min(1, d / 120) / d;
  return [dx * k, dy * k];
}

/** Whether the `i`-th sitter's eyes are shut at `t` seconds: a quick blink now and then, each in its own time. */
export const blinks = (i: number, t: number): boolean => (((t + i * 1.31) % LIFE.eyes.blinkS) + LIFE.eyes.blinkS) % LIFE.eyes.blinkS < 0.13;
