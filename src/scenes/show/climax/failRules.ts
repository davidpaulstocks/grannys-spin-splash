/**
 * The failure sequence's pure parts (unit-tested): how tense the last seconds are, and the
 * timeline of a time-out in miniature of the climax (owner, 2026-12-09: "when the player fails it
 * doesn't feel like a dramatic failure with tension"). Times are ms after the water runs dry.
 */

/** The beats of a failed show, in the order they play, with when each starts. */
export const FAIL_BEATS = {
  /** The scene holds still for a heartbeat. */
  hitStop: 0,
  /** The bar sputters and the star's fill stops short, shudders and fizzles. */
  sputter: 120,
  /** The instruments sag and go grey, one after another, from this moment. */
  sag: 300,
  /** The cage clangs shut, the camera shakes, the leader slumps. */
  clang: 800,
  /** A single dry puff of cloud over the leader. */
  puff: 1000,
  /** The end card opens. */
  card: 2000,
} as const;

/** The gap between one instrument going grey and the next, and the longest the greying may last. */
export const SAG_GAP_MS = 60;
export const SAG_MAX_MS = 700;

/** How grey an instrument ends up (alpha) and how far it sags (scale of its height). */
export const SAG_ALPHA = 0.5;
export const SAG_SCALE = 0.9;

/** How long the hit-stop holds the wind-down back, ms. */
export const FAIL_HIT_STOP_MS = 120;

/** How tense `second` (the whole second left, `total` counted) is: 0 at the first counted second, 1 at the last. */
export function tension(second: number, total: number): number {
  if (total <= 1) return 1;
  const s = Math.min(Math.max(second, 1), total);
  return (total - s) / (total - 1);
}

/** The cage's lean in degrees at a tension: from `base` up to `base * (1 + gain)`. */
export function panicDegrees(base: number, level: number, gain = 1.2): number {
  return base * (1 + gain * Math.min(1, Math.max(0, level)));
}

/** When (ms after the sag starts) each of `count` instruments goes grey: evenly spaced, squeezed to fit `SAG_MAX_MS`. */
export function sagTimes(count: number): readonly number[] {
  if (count <= 0) return [];
  const gap = count > 1 ? Math.min(SAG_GAP_MS, SAG_MAX_MS / (count - 1)) : 0;
  return Array.from({ length: count }, (_, i) => Math.round(i * gap));
}

/** The beats in time order, as [name, at] pairs. */
export function failTimeline(): readonly (readonly [string, number])[] {
  return Object.entries(FAIL_BEATS).sort((a, b) => a[1] - b[1]);
}
