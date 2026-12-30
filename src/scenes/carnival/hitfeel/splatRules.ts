/** Which frame of the splat is on, and how big and solid it is (pure, unit-tested). */

import { HIT_SPLAT } from './hitfeel.data';

export interface SplatFrame {
  /** 0 the tight burst, 1 and 2 the splat at its size, 3 its ring breaking, 4 the last drops. */
  readonly frame: number;
  readonly grow: number;
  readonly alpha: number;
}

/** `age` ms after contact and `past` ms after the hold ended (below 0 while it lasts); null once it is over. */
export function splatFrame(age: number, past: number): SplatFrame | null {
  if (past < 0) {
    const frame = Math.min(2, Math.floor(Math.max(0, age) / HIT_SPLAT.frameMs));
    // The burst's own frame is small in its cell: drawn bigger, it covers what the next one does.
    return { frame, grow: frame === 0 ? HIT_SPLAT.first : 1, alpha: HIT_SPLAT.alpha };
  }
  const k = past / HIT_SPLAT.fadeMs;
  if (k >= 1) return null;
  return {
    frame: k < 0.5 ? 3 : 4,
    grow: 1 + (HIT_SPLAT.swell - 1) * k,
    alpha: HIT_SPLAT.alpha * (1 - k * k),
  };
}
