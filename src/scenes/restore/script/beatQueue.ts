/**
 * One thing at a time (pure, unit-tested). Beats run one after another: a beat starts when it is
 * ready (`afterMs` since it was queued) and `BEAT_GAP_MS` have passed since the last one ended, holds
 * the stage for its `ms`, then ends. The queue keeps its own clock from the deltas it is handed, so
 * it needs no timer and stands still when the scene is paused or frozen.
 */

import { BEAT_GAP_MS } from '../restore.data';
import type { Beat } from '../restore.types';
import { FLUSH_LIMIT } from './script.data';

export interface BeatHooks {
  onStart(beat: Beat): void;
  onEnd(beat: Beat): void;
}

interface Queued {
  readonly beat: Beat;
  readonly readyAt: number;
}

export class BeatQueue {
  private _now = 0;
  private _lastEndAt = Number.NEGATIVE_INFINITY;
  private readonly _waiting: Queued[] = [];
  private _active: { beat: Beat; endAt: number } | null = null;

  constructor(
    private readonly _hooks: BeatHooks,
    private readonly _gapMs: number = BEAT_GAP_MS,
  ) {}

  /** True while a beat holds the stage. */
  get busy(): boolean {
    return this._active !== null;
  }

  /** Beats queued and not yet started. */
  get pending(): number {
    return this._waiting.length;
  }

  /** The queue's own clock, ms. */
  get now(): number {
    return this._now;
  }

  /** Queues `beat`; it is ready `beat.afterMs` from now. */
  enqueue(beat: Beat): void {
    this._waiting.push({ beat, readyAt: this._now + (beat.afterMs ?? 0) });
  }

  /** Moves the clock on by `deltaMs` and starts and ends whatever is due. */
  update(deltaMs: number): void {
    this._now += Math.max(0, deltaMs);
    for (let guard = 0; guard < FLUSH_LIMIT; guard++) {
      if (this._active) {
        if (this._now < this._active.endAt) return;
        this._end(this._active.endAt);
        continue;
      }
      const next = this._waiting.findIndex((q) => q.readyAt <= this._now);
      if (next < 0 || this._now < this._lastEndAt + this._gapMs) return;
      const [queued] = this._waiting.splice(next, 1);
      if (queued) this._start(queued.beat);
    }
  }

  /** Debug: ends the beat in hand and runs every queued one at once, ignoring gaps and delays. Returns how many ran. */
  flush(): number {
    let ran = 0;
    if (this._active) this._end(this._now);
    while (this._waiting.length > 0 && ran < FLUSH_LIMIT) {
      const queued = this._waiting.shift();
      if (!queued) break;
      this._start(queued.beat);
      if (this._active) this._end(this._now);
      ran++;
    }
    return ran;
  }

  private _start(beat: Beat): void {
    this._active = { beat, endAt: this._now + Math.max(0, beat.ms) };
    this._hooks.onStart(beat);
    beat.run();
    if (beat.ms <= 0 && this._active) this._end(this._now);
  }

  private _end(at: number): void {
    const done = this._active;
    if (!done) return;
    this._active = null;
    this._lastEndAt = at;
    this._hooks.onEnd(done.beat);
  }
}
