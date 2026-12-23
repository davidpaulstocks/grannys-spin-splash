/**
 * What `AudioOrchestra` stands on: the audio context, the signal path, the
 * conductor and the clock, and the three questions every cue asks of them
 * (is a round running, which step is next, when does it fall).
 */

import { chordPitches } from '../asmr/chordTones';
import { resolveScore } from '../scores';
import type { Conductor } from './Conductor';
import type { OrchestraGraph } from './OrchestraGraph';
import type { InstrumentId, Score } from './score.types';
import { StepClock } from './StepClock';

/** The running round's parts. */
export interface Live {
  readonly ctx: AudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
}

/** Where a cue falls: the step and its audio time, the one before it, and the clock's origin. */
export interface CueAt {
  readonly step: number;
  readonly time: number;
  readonly prevTime: number;
  readonly origin: number;
  /** The earliest an unquantised note could sound (now plus the cue lead). */
  readonly earliest: number;
}

/** How soon after "now" a cue may land. */
export const CUE_MIN_LEAD_SECONDS = 0.012;

export class OrchestraCore {
  protected readonly _clock = new StepClock();
  protected _ctx: AudioContext | null = null;
  protected _graph: OrchestraGraph | null = null;
  protected _conductor: Conductor | null = null;

  /** Whether the clock is running, and, given a score id, whether it is that score that is playing. */
  isPlaying(scoreId?: string): boolean {
    if (!this._clock.running) return false;
    return scoreId === undefined || this._conductor?.score.id === scoreId;
  }

  /** The running round's parts, or null when nothing is playing. */
  protected _live(): Live | null {
    const { _ctx: ctx, _graph: graph, _conductor: conductor } = this;
    return this._clock.running && ctx && graph && conductor ? { ctx, graph, conductor } : null;
  }

  /** Runs `play` with the running band's parts and where the next step falls; false (and no call) when no band is playing. Lets a scene voice its own cues in the band's key without growing this engine. */
  cue(play: (live: Live, at: CueAt) => void, grid = 1): boolean {
    const live = this._live();
    if (!live) return false;
    const { step, time } = this._at(live, grid);
    const origin = this._clock.origin;
    play(live, {
      step,
      time,
      prevTime: live.conductor.timeOfStep(step - 1, origin),
      origin,
      earliest: live.ctx.currentTime + CUE_MIN_LEAD_SECONDS,
    });
    return true;
  }

  /**
   * Like `cue`, for notes over a band that may already have landed its closing chord (its clock stopped):
   * they fall a moment from now, unquantised, the step given is the clock's last. False when no band is seated.
   */
  ringCue(play: (live: Live, at: CueAt) => void): boolean {
    const { _ctx: ctx, _graph: graph, _conductor: conductor } = this;
    if (!ctx || !graph || !conductor) return false;
    const time = ctx.currentTime + CUE_MIN_LEAD_SECONDS;
    const origin = this._clock.origin;
    const step = Math.max(0, this._clock.step - 1);
    play({ ctx, graph, conductor }, { step, time, prevTime: time, origin, earliest: time });
    return true;
  }

  /** Position within the current beat, 0..1 (a beat is `stepsPerBeat` steps in any metre). */
  beatPhase(): number {
    const live = this._live();
    if (!live) return 0;
    const beats = (live.ctx.currentTime - this._clock.origin) / live.conductor.metre.beatSeconds;
    return beats - Math.floor(beats);
  }

  /** Every MIDI pitch of the chord sounding now, low to high, so a splash can be tuned to it; empty before a round. */
  currentChordPitches(): number[] {
    return this._conductor ? chordPitches(this._conductor.chordAt(this._clock.step)) : [];
  }

  /** The next step a moment from now (on a multiple of `grid` steps), and the audio time it falls on. */
  protected _at({ ctx, conductor }: Live, grid = 1): { step: number; time: number } {
    const step = this._nextStep(ctx.currentTime + CUE_MIN_LEAD_SECONDS, grid);
    return { step, time: conductor.timeOfStep(step, this._clock.origin) };
  }

  /** The first step at or after `time` that falls on a multiple of `grid` steps. */
  protected _nextStep(time: number, grid: number): number {
    const conductor = this._conductor;
    return conductor ? this._clock.nextStep(time, grid, conductor.stepSeconds) : 0;
  }

  /** The score most recently seated (Garden's before any round has started). */
  activeScore(): Score {
    return this._conductor?.score ?? resolveScore('');
  }

  /** The musician seated at a spinner: "Flute", "Harp". */
  seatName(index: number): string {
    return this._conductor?.seatName(index) ?? '';
  }

  /** The instrument seated at a spinner, for the sound water makes on it; null before a round is seated. */
  seatInstrument(index: number): InstrumentId | null {
    return this._conductor?.seatInstrument(index) ?? null;
  }
}
