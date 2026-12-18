/** Whether the player has sound on, asked once ten seconds into live play (Poki research F12; pure, unit-tested). */

/** Live session time at which sound is asked about, ms. */
export const SOUND_PROBE_MS = 10_000;

export class SoundProbe {
  private _done = false;

  /** Returns the answer once, the first time `liveMs` reaches the probe time; null before and after. */
  check(liveMs: number, soundIsOn: () => boolean): boolean | null {
    if (this._done || liveMs < SOUND_PROBE_MS) return null;
    this._done = true;
    return soundIsOn();
  }
}
