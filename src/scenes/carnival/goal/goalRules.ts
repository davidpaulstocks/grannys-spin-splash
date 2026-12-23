/** The cage's goal cues as pure rules (unit-tested): which padlock the sparks fill, how full it is, how many dots, when the singer calls. */

import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from '../arc.data';
import { CALL } from './goal.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** A cage has three padlocks. */
const LOCKS = 3;

/**
 * The padlock the sparks fill: the first still on the cage (none once the climax has begun). It keeps its
 * dots while it waits to pop by itself after its wave's clear, so they fill and then the lock goes.
 */
export function sparkLock(broken: number, finale: boolean): number | null {
  return finale || broken >= LOCKS ? null : broken;
}

/** 0 to 1: how far the story's progress is toward padlock `i` (the padlocks before it already counted). */
export function lockShare(i: number, progress: number, round: number): number {
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const lo = i <= 0 ? 0 : (LOCK_THRESHOLDS[i - 1] ?? 0) * scale;
  const hi = (LOCK_THRESHOLDS[i] ?? lo + 1) * scale;
  return clamp01((progress - lo) / Math.max(1e-6, hi - lo));
}

/** The dots lit for `share` of `count`: rounded down, so the last lights only when the padlock is ready. */
export function dotsLit(share: number, count: number): number {
  return Math.max(0, Math.min(count, Math.floor(clamp01(share) * count + 1e-9)));
}

/** What the call for help looks at. */
export interface CallAsk {
  /** A wave has just begun, or the cage has just landed in its corner. */
  readonly cue: boolean;
  /** A padlock is lit, the cage's climax is on, a villain has the stage. */
  readonly busy: boolean;
  readonly sinceLastMs: number;
}

/** Whether the singer calls for help now. */
export function callDue(a: CallAsk): boolean {
  return a.cue && !a.busy && a.sinceLastMs >= CALL.minGapMs;
}

/** Where a spark is `k` (0 to 1) of its way from `a` to `b`, arcing `arcPx` up; it eases in to the end. */
export function sparkPoint(
  a: { readonly x: number; readonly y: number },
  b: { readonly x: number; readonly y: number },
  k: number,
  arcPx: number,
): { x: number; y: number } {
  const t = clamp01(k);
  const e = t * t * (3 - 2 * t);
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e - Math.sin(t * Math.PI) * arcPx,
  };
}
