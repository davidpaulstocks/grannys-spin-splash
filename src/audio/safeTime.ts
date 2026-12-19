/**
 * Audio times that can never be out of range. `AudioScheduledSourceNode.stop(t)` throws a RangeError
 * when `t` is negative or not a finite number, and a `start` after a stop is refused too; a time
 * worked out from a clock that has not started yet, or from a NaN pitch or length, must not reach it.
 */

/** The least a sound is allowed to last, seconds. */
export const MIN_SOUND_SECONDS = 0.001;

/** A usable audio time: finite and not negative (anything else becomes `fallback`). */
export function finiteTime(t: number, fallback = 0): number {
  return Number.isFinite(t) && t >= 0 ? t : fallback;
}

/** A stop time that is finite and at least `MIN_SOUND_SECONDS` after `start`. */
export function safeStopTime(start: number, end: number): number {
  const from = finiteTime(start);
  const to = Number.isFinite(end) ? end : from;
  return Math.max(from + MIN_SOUND_SECONDS, to);
}

/** Stops a source at `end`, clamped, and never throws (a source already stopped is left alone). */
export function stopSafely(node: { stop(when?: number): void }, start: number, end: number): void {
  try {
    node.stop(safeStopTime(start, end));
  } catch {
    // Already stopped or never started: nothing to do.
  }
}
