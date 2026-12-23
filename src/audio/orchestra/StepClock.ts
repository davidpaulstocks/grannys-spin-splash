/**
 * The orchestra's real-time clock: counts steps against the audio clock and
 * tops up the notes due in the next moment. It knows nothing about what is
 * played; `AudioOrchestra` hands it a function to call for each due step.
 */

/** How far ahead of the audio clock notes are scheduled, and how often that is topped up. */
const LOOKAHEAD_SECONDS = 0.11;
const SCHEDULER_INTERVAL_MS = 25;
/** A stalled tab resumes from "now" instead of machine-gunning the notes it missed. */
const MAX_LATE_SECONDS = 0.06;
const START_DELAY_SECONDS = 0.06;

/** Plays one step: given the step index and the audio time it falls on. */
export type StepPlayer = (step: number, time: number) => void;

export class StepClock {
  /** Audio-clock time at which step 0 falls. */
  origin = 0;
  /** The next step to schedule. */
  step = 0;
  private _timer: ReturnType<typeof setInterval> | null = null;
  private _running = false;
  /** The step a closing chord lands on: nothing from it on is scheduled, and the clock stops there. */
  private _end = Number.POSITIVE_INFINITY;

  get running(): boolean {
    return this._running;
  }

  /** Whether the clock has been told where to end (a closing chord is coming). */
  get ending(): boolean {
    return Number.isFinite(this._end);
  }

  /** The clock schedules every step before `step` and then stops by itself. */
  endAt(step: number): void {
    this._end = step;
  }

  /** Stopped and back to step 0, for a new round. */
  rewind(): void {
    this.halt();
    this.step = 0;
  }

  /**
   * Starts (or resumes) ticking. Resuming keeps the step counter, so the
   * origin is moved to wherever makes the next step due a moment from now.
   * `tick` is called once at once and then every 25 ms.
   */
  start(ctx: BaseAudioContext, stepSeconds: number, tick: () => void): void {
    this.origin = ctx.currentTime + START_DELAY_SECONDS - this.step * stepSeconds;
    this._end = Number.POSITIVE_INFINITY;
    this._running = true;
    tick();
    this._timer = setInterval(tick, SCHEDULER_INTERVAL_MS);
  }

  /** Stops ticking; the step counter is kept for a resume. */
  halt(): void {
    this._running = false;
    if (this._timer !== null) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  /** The first step at or after audio time `time` that falls on a multiple of `grid` steps. */
  nextStep(time: number, grid: number, stepSeconds: number): number {
    const exact = (time - this.origin) / stepSeconds;
    return Math.max(0, Math.ceil(exact / grid) * grid);
  }

  /**
   * Schedules every step falling inside the lookahead window, through
   * `timeOf` (which may swing) and `play`. A step already too late is skipped;
   * at the end step (`endAt`) the clock stops.
   */
  advance(now: number, timeOf: (step: number, origin: number) => number, play: StepPlayer): void {
    for (;;) {
      if (this.step >= this._end) return this.halt();
      const time = timeOf(this.step, this.origin);
      if (time >= now + LOOKAHEAD_SECONDS) break;
      if (time >= now - MAX_LATE_SECONDS) play(this.step, Math.max(time, now));
      this.step++;
    }
  }
}
