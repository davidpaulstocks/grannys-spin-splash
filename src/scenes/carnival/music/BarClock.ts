/**
 * The bar the band is in, for the layers' bar lines: counted from the band's own steps when it plays, else
 * from the music's clock since the world started (no sound yet, or a test). A bar is taken as reached
 * `LAYERS.barLeadS` before its downbeat, so a layer joining on it plays the downbeat (the band is scheduled
 * ahead). Says when the count changed hands, so the band can take the new count over without a jump.
 */

import type { Metre } from '../../../audio/orchestra/metre';
import { LAYERS } from './build.data';
import type { OrchestraPort } from './orchestraPort';

export class BarClock {
  private _barMs = 2500;
  private _startMs = 0;
  private _source: 'band' | 'clock' = 'clock';
  /** Steps in the band's bar (the grid a layer's entrance lands on). */
  stepsPerBar = 16;

  constructor(private readonly _port: OrchestraPort) {}

  /** A world starts at `nowMs` in `metre`. */
  start(metre: Metre, nowMs: number): void {
    this.stepsPerBar = metre.stepsPerBar;
    this._barMs = metre.stepsPerBar * metre.stepSeconds * 1000;
    this._startMs = nowMs;
    this._source = 'clock';
  }

  /** The bar now, and whether the count changed hands since the last call. */
  now(nowMs: number): { bar: number; switched: boolean } {
    const band = { bar: -1 };
    this._port.cue((live, at) => {
      const lead = Math.ceil(LAYERS.barLeadS / live.conductor.stepSeconds);
      band.bar = Math.floor((at.step + lead) / live.conductor.metre.stepsPerBar);
    });
    const source = band.bar >= 0 ? 'band' : 'clock';
    const bar =
      band.bar >= 0
        ? band.bar
        : Math.floor((nowMs - this._startMs + LAYERS.barLeadS * 1000) / this._barMs);
    const switched = source !== this._source;
    this._source = source;
    return { bar, switched };
  }
}
