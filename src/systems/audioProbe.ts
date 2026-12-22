/**
 * Whether the player can hear the game (docs/BREAKTHROUGH_STRATEGY.md 1.3, E3): the audio context's
 * state is read once, after a fixed time of live play, and reported as on or off.
 */

/** Live play time at which the audio state is read, ms. */
export const AUDIO_PROBE_AT_MS = 10_000;

/** `on` when the context is running; anything else (suspended, interrupted, closed, missing) is `off`. */
export function audioHeard(state: string | null | undefined): 'on' | 'off' {
  return state === 'running' ? 'on' : 'off';
}

/** Fires once, on the first frame at or after the probe time. */
export class AudioProbe {
  private _ms = 0;
  private _done = false;

  /** Adds a frame of live time; returns `on` or `off` exactly once, else null. */
  advance(
    deltaMs: number,
    live: boolean,
    state: () => string | null | undefined,
  ): 'on' | 'off' | null {
    if (this._done) return null;
    if (live) this._ms += Math.max(0, deltaMs);
    if (this._ms < AUDIO_PROBE_AT_MS) return null;
    this._done = true;
    return audioHeard(state());
  }
}
