/**
 * What `AudioOrchestra` stands on: the audio context, the signal path, the
 * conductor and the clock, and the three questions every cue asks of them
 * (is a round running, which step is next, when does it fall).
 */

import type { Conductor } from './Conductor';
import type { OrchestraGraph } from './OrchestraGraph';
import { StepClock } from './StepClock';

/** The running round's parts. */
export interface Live {
  readonly ctx: AudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
}

/** How soon after "now" a cue may land. */
export const CUE_MIN_LEAD_SECONDS = 0.012;

export class OrchestraCore {
  protected readonly _clock = new StepClock();
  protected _ctx: AudioContext | null = null;
  protected _graph: OrchestraGraph | null = null;
  protected _conductor: Conductor | null = null;

  /** The running round's parts, or null when nothing is playing. */
  protected _live(): Live | null {
    const { _ctx: ctx, _graph: graph, _conductor: conductor } = this;
    return this._clock.running && ctx && graph && conductor ? { ctx, graph, conductor } : null;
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
}
