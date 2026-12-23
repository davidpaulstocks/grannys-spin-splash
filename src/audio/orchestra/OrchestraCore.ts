/**
 * What `AudioOrchestra` stands on: the audio context, the signal path, the
 * conductor and the clock, and the three questions every cue asks of them
 * (is a round running, which step is next, when does it fall).
 */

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
