/**
 * A queue of small one-off jobs (texture bakes, a sound's set-up) run a little each frame, so the
 * work a thing would otherwise do the first time it appears is done before it is needed and never
 * all in one frame. Pure: no Phaser, the clock is passed in.
 */

export interface WarmJob {
  readonly name: string;
  readonly run: () => void;
}

/** Frames to leave alone after the build before the first job: the opening's own first frames come first. */
export const WARM_WAIT_FRAMES = 20;
/** Milliseconds of jobs a frame may take: once a frame has spent this much, the rest wait for the next. */
export const WARM_BUDGET_MS = 3;

export class WarmQueue {
  private readonly _jobs: WarmJob[];
  private _wait: number;
  /** Jobs that threw: named, and never tried again. */
  readonly failed: string[] = [];

  constructor(
    jobs: readonly WarmJob[],
    private readonly _now: () => number,
    wait = WARM_WAIT_FRAMES,
    private readonly _budgetMs = WARM_BUDGET_MS,
  ) {
    this._jobs = [...jobs];
    this._wait = wait;
  }

  get done(): boolean {
    return this._jobs.length === 0;
  }

  get left(): number {
    return this._jobs.length;
  }

  /**
   * One frame's share: at least one job, then more while the frame's budget lasts. A job that
   * throws is dropped (the thing it warmed still bakes itself on first use). Returns how many ran.
   */
  step(): number {
    if (this._wait > 0) {
      this._wait--;
      return 0;
    }
    const start = this._now();
    let ran = 0;
    while (this._jobs.length > 0) {
      const job = this._jobs.shift();
      if (!job) break;
      try {
        job.run();
      } catch {
        this.failed.push(job.name);
      }
      ran++;
      if (this._now() - start >= this._budgetMs) break;
    }
    return ran;
  }

  /** Runs everything left at once (the thing is needed now). */
  flush(): void {
    this._wait = 0;
    while (!this.done) this.step();
  }
}
