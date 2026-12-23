/**
 * The band's level and how far under water it is, on the band's own duress stage (`duress.ts`): the
 * level follows how many play (a small band is not as loud as the tutti); the cage's hush, a knock-out
 * and one heart left hold the band down; a lost heart plunges it for a moment. All on the band's graph,
 * so the damage duck on the band's bus can never leave the level wrong when it lets go.
 */

import { OPEN } from '../../../audio/orchestra/duress';
import { holdFor, type HoldKind } from './expressionRules';
import { BAND_TRIM, HOLD, HURT } from './music.data';
import { bandTrim, type MusicMode } from './musicRules';
import type { OrchestraPort } from './orchestraPort';

/** What the mood reads each frame. */
export interface MoodFrame {
  readonly playing: number;
  readonly cap: number;
  readonly mode: MusicMode;
  readonly hushed: boolean;
  readonly knockedOut: boolean;
  readonly lowHearts: boolean;
}

export class BandMood {
  private _trim = -1;
  private _hold: HoldKind = 'open';

  constructor(private readonly _port: OrchestraPort) {}

  /** A new world: nothing applied yet (the band is seated wide open, at full level). */
  reset(): void {
    this._trim = -1;
    this._hold = 'open';
  }

  /** What the band is held at (the read-out). */
  get hold(): HoldKind {
    return this._hold;
  }

  /** Once a frame: the level and the hold, applied only when they change (and only to a band that is playing). */
  frame(f: MoodFrame): void {
    const trim = bandTrim(f.playing, f.cap, f.mode);
    if (Math.abs(trim - this._trim) >= BAND_TRIM.step) {
      if (this._port.cue((l) => l.graph.duress.trim(trim, BAND_TRIM.ms / 1000))) this._trim = trim;
    }
    const hold = holdFor(f);
    if (hold === this._hold) return;
    const was = this._hold;
    const applied = this._port.cue((l) => {
      if (hold !== 'open') l.graph.duress.hold(HOLD[hold].depth, HOLD[hold].inS);
      else if (was !== 'open') l.graph.duress.hold(OPEN, HOLD[was].outS);
    });
    if (applied) this._hold = hold;
  }

  /** A lost heart: the band goes under water for a moment and comes back. */
  plunge(): void {
    this._port.cue((l) => l.graph.duress.plunge(HURT.plunge));
  }
}
