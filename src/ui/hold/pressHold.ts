/**
 * A press that must be held to count (pure, unit-tested in `tests/unit/pressHold.test.ts`). The
 * owner, 2026-12-23: a child tapping near the top of the screen opened the Line-Up and paused the
 * game by mistake. A control that stops play is therefore opened by a deliberate press-and-hold:
 * the finger stays down, without sliding off, for `HOLD_MS`, while a ring fills. A quick tap is not
 * an open; it is handed back to play as an ordinary tap. A press that slides away is neither. The
 * pause button's own hold (`carnival/hud/pauseHold.ts`) takes as long.
 */

import { HOLD_MS } from '../../scenes/carnival/hud/pauseHold';

/** How long the finger must stay down, ms: the pause button's hold, so the two feel the same. */
export { HOLD_MS };
/** A finger may wander this far, logical px, and still be holding. */
export const HOLD_SLOP_PX = 28;
/** A press released before this share of the hold is a tap (one let go nearer the end is nothing: a hold that gave up). */
export const TAP_SHARE = 0.75;

export interface Hold {
  readonly id: number;
  readonly x0: number;
  readonly y0: number;
  readonly at: number;
  /** Slid further than `HOLD_SLOP_PX`: it will never open. */
  readonly slid: boolean;
  /** Reached the full hold: it opened, and its release does nothing more. */
  readonly fired: boolean;
}

/** A press of pointer `id` at (`x`, `y`) at time `now`. */
export function holdStart(id: number, x: number, y: number, now: number): Hold {
  return { id, x0: x, y0: y, at: now, slid: false, fired: false };
}

/** The press after the finger moved to (`x`, `y`). */
export function holdMove(h: Hold, x: number, y: number): Hold {
  if (h.slid || h.fired) return h;
  return Math.hypot(x - h.x0, y - h.y0) > HOLD_SLOP_PX ? { ...h, slid: true } : h;
}

/** 0 to 1: how far the hold is (0 once it has slid). */
export function holdProgress(h: Hold, now: number): number {
  if (h.slid) return 0;
  if (h.fired) return 1;
  return Math.min(1, Math.max(0, (now - h.at) / HOLD_MS));
}

/** True on the frame the hold completes: the caller opens, then keeps `holdFire(h)`. */
export function holdDue(h: Hold, now: number): boolean {
  return !h.fired && !h.slid && now - h.at >= HOLD_MS;
}

/** The press once it has opened. */
export function holdFire(h: Hold): Hold {
  return { ...h, fired: true };
}

/** What a release means: an open already done ('none'), a quick 'tap' handed back to play, or a 'slide' (a drag, also play's). */
export type HoldRelease = 'none' | 'tap' | 'slide' | 'gaveUp';

/** What letting go of `h` at `now` means. */
export function holdRelease(h: Hold, now: number): HoldRelease {
  if (h.fired) return 'none';
  if (h.slid) return 'slide';
  return holdProgress(h, now) < TAP_SHARE ? 'tap' : 'gaveUp';
}
