/**
 * Caps how many synthesised voices sound at once. A new voice that would
 * make the count go over the cap is refused; the voices already sounding are
 * never cut off. A voice counts from its start time to its end time, so the
 * cap holds on a real clock (notes scheduled a little ahead) and on an
 * offline render (everything scheduled at time zero).
 */

import { MAX_SYNTH_VOICES } from './synthKit.data';

interface Span {
  readonly start: number;
  readonly end: number;
}

export class VoiceBudget {
  private _spans: Span[] = [];

  constructor(private readonly _cap: number = MAX_SYNTH_VOICES) {}

  /**
   * Asks for a voice sounding from `start` to `end`. Returns false (and
   * records nothing) when the cap's worth of voices would already be sounding
   * at `start`. `now` is the context's clock: voices that ended before it are
   * forgotten.
   */
  tryAcquire(now: number, start: number, end: number): boolean {
    this._spans = this._spans.filter((span) => span.end > now);
    let sounding = 0;
    for (const span of this._spans) {
      if (span.start <= start && span.end > start) sounding++;
    }
    if (sounding >= this._cap) return false;
    this._spans.push({ start, end });
    return true;
  }

  /** Forgets every voice (a new offline render, a test). */
  clear(): void {
    this._spans = [];
  }
}
