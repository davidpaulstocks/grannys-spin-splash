/**
 * The light mode a slow phone falls into (pure, unit-tested). Poki's mobile playtest of 24a: four phones
 * in ten ran at 4 to 12 frames a second, two sliding down over a run. `LOW_POWER` already lightens every
 * touch device from the start; this watches the frame time itself and, when a rolling average stays above
 * `slowMs` for `holdMs`, switches the non-essential effects off for the rest of the session. Hysteresis:
 * the clock only runs down again once the average is back under `fastMs`, so a frame rate hovering at the
 * line neither trips it on one spike nor resets it on one good frame. Hidden pages and frames longer than
 * `gapMs` (a tab coming back, a stall in loading) are ignored.
 */

export interface DowngradeTuning {
  /** The rolling average above which the clock runs, ms a frame (about 22 frames a second). */
  readonly slowMs: number;
  /** The average under which the clock runs back down, ms a frame. */
  readonly fastMs: number;
  /** How long the average must stay slow, ms of wall time. */
  readonly holdMs: number;
  /** How quickly the average follows (0 to 1 a frame). */
  readonly blend: number;
  /** A frame longer than this is not counted, ms. */
  readonly gapMs: number;
}

export const DOWNGRADE: DowngradeTuning = {
  slowMs: 45,
  fastMs: 34,
  holdMs: 3000,
  blend: 0.08,
  gapMs: 400,
};

export interface DowngradeState {
  avgMs: number;
  slowForMs: number;
  light: boolean;
}

export function newDowngrade(): DowngradeState {
  return { avgMs: 16.7, slowForMs: 0, light: false };
}

/** Takes one frame of `frameMs` (`hidden`: the page is not shown); returns true on the frame the light mode begins. */
export function stepDowngrade(
  s: DowngradeState,
  frameMs: number,
  hidden: boolean,
  t: DowngradeTuning = DOWNGRADE,
): boolean {
  if (s.light || hidden || !(frameMs > 0) || frameMs > t.gapMs) return false;
  s.avgMs += (frameMs - s.avgMs) * t.blend;
  if (s.avgMs > t.slowMs) s.slowForMs += frameMs;
  else if (s.avgMs < t.fastMs) s.slowForMs = Math.max(0, s.slowForMs - frameMs);
  if (s.slowForMs < t.holdMs) return false;
  s.light = true;
  return true;
}
