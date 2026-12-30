/** The cage's goal cues as pure rules (unit-tested): which padlock the sparks fill, how full it is, when the singer calls. */

import { LOCK_ROUND_SCALE } from '../arc.data';
import { lockMarks } from '../gardenlen/lockMarks';
import { CALL } from './goal.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** A cage has three padlocks. */
const LOCKS = 3;

/**
 * The padlock the sparks fill: the first still on the cage (none once the climax has begun). It keeps its
 * dots while it waits to pop by itself after its wave's clear, so it fills and then the lock goes.
 */
export function sparkLock(broken: number, finale: boolean): number | null {
  return finale || broken >= LOCKS ? null : broken;
}

/** 0 to 1: how far the story's progress is toward padlock `i` (the padlocks before it already counted). */
export function lockShare(i: number, progress: number, round: number): number {
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const marks = lockMarks().thresholds;
  const lo = i <= 0 ? 0 : (marks[i - 1] ?? 0) * scale;
  const hi = (marks[i] ?? lo + 1) * scale;
  return clamp01((progress - lo) / Math.max(1e-6, hi - lo));
}

/** Moves the shown gold level toward `target` at `rate` (share per second); it never rises past it and drops at once. */
export function riseTo(shown: number, target: number, rate: number, dtMs: number): number {
  return target <= shown
    ? clamp01(target)
    : Math.min(clamp01(target), shown + (rate * dtMs) / 1000);
}

/** 0 to 1 of the whole padlock: the milestones passed and how far the next one is. */
export function fillOverall(broken: number, share: number): number {
  return clamp01((Math.min(LOCKS, broken) + clamp01(share)) / LOCKS);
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
