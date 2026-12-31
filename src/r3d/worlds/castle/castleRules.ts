/** Pure sums of the Castle's stage (unit-tested): how a flame licks, the gate that is always being raised and dropped, the suit of armour that is not empty. */

import { LIFE } from './castle.data';

export interface Flame {
  /** Its height and width against its rest, and its lean (radians). */
  readonly tall: number;
  readonly wide: number;
  readonly lean: number;
  /** How bright the light about it is, 0 to 1. */
  readonly light: number;
}

/** The `i`-th flame at `t` seconds: three waves that never fall in step, so no two torches flicker together. */
export function flameAt(i: number, t: number): Flame {
  const q = t * LIFE.flame.hz + i * 2.39;
  const a = Math.sin(q);
  const b = Math.sin(q * 1.73 + i);
  const c = Math.sin(q * 0.37 + i * 1.3);
  return {
    tall: 1 + 0.1 * a + 0.07 * b,
    wide: 1 - 0.07 * a + 0.04 * c,
    lean: 0.09 * b + 0.07 * c,
    light: Math.max(0, Math.min(1, 0.78 + 0.1 * a + 0.08 * b + 0.04 * c)),
  };
}

/** How long one raising and dropping of the gate takes. */
export const gateLength = (): number => LIFE.gate.upS + LIFE.gate.holdS + LIFE.gate.dropS + 0.35;

/** How far the gate is up (0 down, 1 as high as it goes) `t` seconds into its turn: hauled up in clanks, held, let go, and a small bounce. */
export function gateUp(t: number): number {
  const { upS, holdS, dropS } = LIFE.gate;
  if (t < 0) return 0;
  if (t < upS) {
    // Seven clanks of the winch: each a pull and a rest.
    const n = 7;
    const k = (t / upS) * n;
    const i = Math.floor(k);
    return Math.min(1, (i + Math.min(1, (k - i) * 1.8)) / n);
  }
  if (t < upS + holdS) return 1;
  const f = t - upS - holdS;
  if (f < dropS) return 1 - (f / dropS) ** 2;
  const s = f - dropS;
  return s < 0.35 ? 0.07 * Math.sin((s / 0.35) * Math.PI) : 0;
}

export interface Peep {
  /** How far its visor is open, 0 to 1, and how it rattles (-1 to 1). */
  readonly open: number;
  readonly rattle: number;
}

/** The suit of armour `t` seconds after something startled it: it shakes, looks out, and shuts itself up again. */
export function peepAt(t: number): Peep {
  const n = LIFE.armour.forS;
  if (t < 0 || t >= n) return { open: 0, rattle: 0 };
  const k = t / n;
  const open = Math.min(1, k * 7) * Math.min(1, (1 - k) * 10);
  return { open, rattle: Math.sin(t * 52) * Math.max(0, 1 - k * 3.2) };
}
