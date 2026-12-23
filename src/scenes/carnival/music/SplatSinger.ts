/**
 * Every splat sings one note: on the next step (the half step before it in a slow world), in the chord
 * sounding then, in the splat's own voice, a lone splat stepping through the chord and a streak climbing
 * it; never more than one a target an eighth, three a step (two on a handheld) or eight a bar.
 */

import { SPRAY_CONTOUR } from '../../../audio/orchestra/conductorTuning';
import type { VoiceId } from './music.data';
import { SplatGate, SplatTones, splatTime } from './musicRules';
import { firstWoodwind, type NoteLog } from './NoteLog';
import type { OrchestraPort } from './orchestraPort';
import { playSplat } from './splatPlay';

export class SplatSinger {
  private readonly _tones = new SplatTones();
  private readonly _gate: SplatGate;

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _log: NoteLog,
    lowPower: boolean,
  ) {
    this._gate = new SplatGate(lowPower);
  }

  /** A new world: no note counted yet. */
  reset(): void {
    this._gate.reset();
  }

  /** One note in `voice` for the thing `key` of `size`; `joined` is the band so far (the air voice plays its woodwind). False with no band. */
  note(
    nowMs: number,
    voice: VoiceId,
    key: string,
    size: number,
    joined: readonly boolean[],
  ): boolean {
    return this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const m = conductor.metre;
      if (!this._gate.allow(key, at.step, m.stepsPerBeat, m.stepsPerBar)) return;
      const t = this._tones.next(nowMs, SPRAY_CONTOUR);
      playSplat(conductor, ctx, graph, {
        voice,
        tone: t.tone,
        top: t.top,
        step: at.step,
        time: splatTime(at.earliest, at.prevTime, at.time, conductor.stepSeconds),
        size,
        wind: firstWoodwind(joined, (i) => this._port.seatInstrument(i)),
      });
      this._log.record(voice, t.tone);
    });
  }
}
