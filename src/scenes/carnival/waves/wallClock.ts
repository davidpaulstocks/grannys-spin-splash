/**
 * The wave clocks run on the wall, not only on the game's frames. A phone at 6 fps hands the scene
 * 50 ms (the frame cap) per 166 ms frame, so a wave that timed out in 22 s of game time took 70 s and
 * the garden stood empty (playtest 24a). This returns the longer of the game's step and the real time
 * since the last call, capped per frame so a resumed tab does not jump a whole wave.
 */

/** The most real time one frame may count, ms. */
export const WALL_STEP_CAP_MS = 250;

/** The scene's per-frame cap on game time (a frame this long was cut short), ms. */
export const FRAME_CAP_MS = 50;

let _last = -1;

/** `dtMs` of game time this frame; `nowMs` the real clock. Returns the step the wave clocks use. */
export function wallStep(dtMs: number, nowMs: number): number {
  const real = _last < 0 ? 0 : Math.min(WALL_STEP_CAP_MS, Math.max(0, nowMs - _last));
  _last = nowMs;
  // Only a frame the cap cut short is made up for; a normal frame is the game's own step.
  return dtMs >= FRAME_CAP_MS - 0.5 ? Math.max(dtMs, real) : dtMs;
}

/** Forgets the last frame (a new scene). */
export function resetWallClock(): void {
  _last = -1;
}
