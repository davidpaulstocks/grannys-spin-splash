/** How a target looks while it dies and which tint it wears (pure, so it stays out of the target class). */

import type { Reaction } from './reactions.data';

const DEFLATE_DROP_PX = 520;
const DEFLATE_DROP_SHARE = 0.25;
const DEFLATE_WIDEN = 0.35;
const POP_GROW = 0.45;
const POP_TURN = 0.6;
const FLATTEST = 0.05;
const DIM_TINT = 0x8a8a96;
const TELL_TINT = 0xff9a9a;

export interface DyingLook {
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  readonly yDrop: number;
  readonly alpha: number;
}

/** The look `k` (0 to 1) of the way through dying: a deflate sags flat, anything else swells and fades. */
export function dyingLook(reaction: Reaction, k: number, baseScale: number): DyingLook {
  if (reaction === 'deflate') {
    return {
      sx: baseScale * (1 + DEFLATE_WIDEN * k),
      sy: baseScale * Math.max(FLATTEST, 1 - k),
      rot: 0,
      yDrop: DEFLATE_DROP_PX * k * k * DEFLATE_DROP_SHARE,
      alpha: 1 - k,
    };
  }
  const grow = 1 + POP_GROW * Math.sin(k * Math.PI * 0.5);
  return { sx: baseScale * grow, sy: baseScale * grow, rot: k * POP_TURN, yDrop: 0, alpha: 1 - k };
}

/** The tint to wear: 'fill' (white flash), a colour, or null for none. */
export function tintFor(
  flash: boolean,
  silenced: boolean,
  tell: boolean,
  dormant: number | null,
): number | 'fill' | null {
  if (flash) return 'fill';
  if (silenced) return DIM_TINT;
  if (tell) return TELL_TINT;
  return dormant;
}
