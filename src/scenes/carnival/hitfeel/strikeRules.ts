/** The struck body's first tenth of a second: how long it is held and white, and the shape it wears (pure, unit-tested). */

import { HITFEEL, type StrikeSpec } from './hitfeel.data';

export interface Strike {
  /** When the hold began, and when it ends; the white ends by itself. */
  readonly from: number;
  readonly until: number;
  readonly whiteUntil: number;
  /** Its length along the way the bomb went, held. */
  readonly squash: number;
  /** The bomb's way, of length 1. */
  readonly ux: number;
  readonly uy: number;
}

export interface Pose {
  readonly sx: number;
  readonly sy: number;
  readonly white: boolean;
}

/**
 * The strike a body carries after a blow of `spec` along (dx, dy) at `now`, with `last` already on it. Two holds
 * at once last as long as the longer (never the sum), and none starts within `gapMs` of the end of the last. Frames
 * of `frameMs` too long to hold for show the pose for the one frame.
 */
export function struck(
  spec: StrikeSpec,
  dx: number,
  dy: number,
  now: number,
  last: Strike | null,
  frameMs: number,
): Strike {
  const len = Math.hypot(dx, dy);
  const way = len > 0 ? { ux: dx / len, uy: dy / len } : { ux: 0, uy: -1 };
  const slow = frameMs >= HITFEEL.slowFrameMs;
  const hold = slow || !HITFEEL.parts.hold ? 0 : spec.holdMs;
  const white = slow || !HITFEEL.parts.flash ? 0 : spec.flashMs;
  const joined = last !== null && now < last.until;
  const rested = last === null || now >= last.until + HITFEEL.gapMs;
  const from = joined ? last.from : now;
  const until = joined ? Math.max(last.until, from + hold) : now + (rested ? hold : 0);
  return { from, until, whiteUntil: now + white, squash: spec.squash, ...way };
}

/** True while it stands still. */
export const isHeld = (s: Strike | null, now: number): boolean => s !== null && now < s.until;

/** How much of its knock-back a body shows: none while it stands under the blow, then out over `knockMs`; all of it with no blow on it. */
export function knockShown(s: Strike | null, now: number): number {
  if (!s) return 1;
  const k = Math.max(0, Math.min(1, (now - s.until) / HITFEEL.knockMs));
  return k * (2 - k);
}

/** What is left of the light a finished body stood in: whole while it is held, then slowly out. */
export const lightLeft = (s: Strike | null, now: number): number =>
  s ? Math.max(0, Math.min(1, 1 - (now - s.until) / HITFEEL.lightMs)) : 0;

/** Stretched `along` its way and as much narrower across it, so it keeps its bulk, as the picture's own two scales. */
function shaped(along: number, s: Strike, white: boolean): Pose {
  const across = 1 / Math.sqrt(along);
  return {
    sx: across + (along - across) * s.ux * s.ux,
    sy: across + (along - across) * s.uy * s.uy,
    white,
  };
}

/** Its shape at `now`, or null once it is itself again. */
export function poseAt(s: Strike, now: number): Pose | null {
  // The frame of contact always shows the blow, however long that frame is.
  if (now < s.until || now <= s.from) return shaped(s.squash, s, now <= s.whiteUntil);
  const k = (now - s.until) / HITFEEL.springMs;
  if (k >= 1) return null;
  const rest = (1 - k) * (1 - k);
  return shaped(1 + (HITFEEL.spring - 1) * rest, s, now < s.whiteUntil);
}
