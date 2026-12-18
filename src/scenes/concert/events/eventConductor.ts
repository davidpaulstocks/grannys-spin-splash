/**
 * The single scheduler for big events: weather fronts, the golden gramophone and guest stars.
 * Only one runs at a time, starts are at least BIG_EVENT_SPACING_MS apart, and a heatwave never
 * starts while a menace is on stage. Pure (no Phaser); time is passed in.
 */

import { BIG_EVENT_SPACING_MS, FRONT_LENGTH_MS, type BigEventKind } from './weather.data';
import {
  firstFrontMs,
  nextFrontGapMs,
  pickFront,
  type FrontContext,
  type Rng,
} from './weatherRules';

/** What a caller says about the moment when asking to start an event. */
export interface StartQuery {
  /** The event it wants to start (a heatwave is refused while a menace is out). */
  readonly kind: BigEventKind;
  /** A thief, Dry-ling or Sir Blowdry is on stage. */
  readonly menaceOut: boolean;
}

/** A front the conductor decided to start. */
export interface FrontStart {
  readonly kind: BigEventKind;
  readonly lengthMs: number;
}

/** Owns the running event and the clock for the next front. */
export class EventConductor {
  private _running: { kind: BigEventKind; endsMs: number } | null = null;
  private _lastStartMs = Number.NEGATIVE_INFINITY;
  private _nextFrontMs: number;
  private _fronts = 0;

  /** Starts the conductor; `firstAtMs` is when the first front is due (default 50 s of play). */
  public constructor(
    private readonly _rng: Rng,
    firstAtMs: number = firstFrontMs(),
  ) {
    this._nextFrontMs = firstAtMs;
  }

  /** The kind now running, or null. */
  public get running(): BigEventKind | null {
    return this._running?.kind ?? null;
  }

  /** Whether a big event may start now: nothing running, 20 s since the last start, no heatwave in a menace. */
  public mayStart(nowMs: number, query: StartQuery): boolean {
    this._expire(nowMs);
    if (this._running) return false;
    if (nowMs - this._lastStartMs < BIG_EVENT_SPACING_MS) return false;
    return !(query.kind === 'heatwave' && query.menaceOut);
  }

  /** Registers an event as running from `nowMs` for `lengthMs`; false (and nothing changes) if it may not start. */
  public register(nowMs: number, query: StartQuery, lengthMs: number): boolean {
    if (!this.mayStart(nowMs, query)) return false;
    this._running = { kind: query.kind, endsMs: nowMs + lengthMs };
    this._lastStartMs = nowMs;
    return true;
  }

  /** Ends the running event early (the event's owner finished or was cancelled). */
  public end(kind?: BigEventKind): void {
    if (!this._running || (kind && this._running.kind !== kind)) return;
    this._running = null;
  }

  /**
   * Call each frame with the play clock: returns a front to start now, or null. A front that is
   * due but blocked waits and is tried again next call; the next one is scheduled 80 to 110 s
   * after the start of this one.
   */
  public update(nowMs: number, ctx: Omit<FrontContext, 'first'>): FrontStart | null {
    this._expire(nowMs);
    if (nowMs < this._nextFrontMs) return null;
    const kind = pickFront({ ...ctx, first: this._fronts === 0 }, this._rng);
    const lengthMs = FRONT_LENGTH_MS[kind];
    if (!this.register(nowMs, { kind, menaceOut: ctx.menaceOut }, lengthMs)) return null;
    this._fronts += 1;
    this._nextFrontMs = nowMs + nextFrontGapMs(this._rng);
    return { kind, lengthMs };
  }

  private _expire(nowMs: number): void {
    if (this._running && nowMs >= this._running.endsMs) this._running = null;
  }
}
