/**
 * Every splash plays the next note of Granny's theme (`themeRules.ts`), on the place's lead instrument with
 * the splash's own voice doubling it, on a grid fine enough that it is never more than about 60 ms after the
 * splash; quick splashes run up the scale. It says which pitch it played, so the splash's own pop can be
 * tuned to the same note: one hit, one note.
 */

import { metreOf } from '../../../audio/orchestra/metre';
import type { Score } from '../../../audio/orchestra/score.types';
import { pitchClass, type Mode } from '../../../audio/orchestra/theory';
import type { VoiceId } from './music.data';
import type { NoteLog } from './NoteLog';
import type { OrchestraPort } from './orchestraPort';
import { playThemeNote, type LeadVoice } from './themePlay';
import {
  NoteGate,
  ThemeCursor,
  holdFor,
  noteTime,
  stepMidi,
  themeFloor,
  themeFor,
} from './themeRules';

/** What a splash's note came to: whether a band was there to play it, and the pitch it played (null when a limit held it back). */
export interface Sung {
  readonly band: boolean;
  readonly midi: number | null;
}

export class SplatSinger {
  private _cursor = new ThemeCursor(themeFor(16));
  private readonly _gate = new NoteGate();
  private _lead: LeadVoice | null = null;
  private _floor = themeFloor(null);
  private _key: { tonic: string; tonicPc: number; mode: Mode } = {
    tonic: 'C',
    tonicPc: 0,
    mode: 'major',
  };

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _log: NoteLog,
  ) {}

  /** A new world: its key, its lead (null when none carries a tune: the splash's own voice sings alone), the theme from its first note. */
  reset(score: Score, lead: (LeadVoice & { readonly floor: number }) | null): void {
    const m = metreOf(score, score.bpm);
    this._cursor = new ThemeCursor(themeFor(m.stepsPerBar));
    this._gate.reset();
    this._lead = lead ? { instrument: lead.instrument, sustain: lead.sustain } : null;
    this._floor = themeFloor(lead?.floor ?? null);
    this._key = { tonic: score.tonic, tonicPc: pitchClass(score.tonic), mode: score.mode };
  }

  /** How many notes of the theme the player has played. */
  get played(): number {
    return this._cursor.played;
  }

  /** One note in `voice` for a splash on a thing of `size` px at `nowMs`; `level` 0 to 1 for a quieter one. */
  note(nowMs: number, voice: VoiceId, size: number, level = 1): Sung {
    let midi: number | null = null;
    const band = this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const stepS = conductor.stepSeconds;
      const time = noteTime(at.earliest, at.origin, stepS);
      const step = Math.max(0, Math.floor((time - at.origin) / stepS + 1e-6));
      if (!this._gate.allow(time, Math.floor(step / conductor.metre.stepsPerBar))) return;
      const next = this._cursor.peek(nowMs);
      const pitch = stepMidi(
        next,
        this._key,
        this._floor,
        conductor.chordAt(step),
        this._cursor.base,
      );
      const steps = next.kind === 'tune' ? next.note.steps : 1;
      playThemeNote(conductor, ctx, graph, this._lead, {
        midi: pitch,
        step,
        time,
        hold: holdFor(steps, stepS),
        voice,
        top: next.kind === 'run' && next.top,
        size,
        level,
      });
      this._cursor.commit(next, pitch, nowMs);
      this._log.record(next.kind === 'tune' ? `tune:${voice}` : `run:${voice}`, pitch);
      midi = pitch;
    });
    return { band, midi };
  }
}
