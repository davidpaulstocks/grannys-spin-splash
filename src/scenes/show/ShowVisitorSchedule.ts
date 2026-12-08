/**
 * When a visitor comes to a show, and which one. Pure, with an injectable random function, so it is
 * unit-tested. From act two on (act index 1): one on stage at a time in act two, up to two in act
 * three, never during the splash wave, the Frenzy or the last moments of an act (the scene says
 * when none may start); the first of every show is a treat, and in a player's first show only
 * treats come. Timing is the gig's (`VISIT_SCHEDULE`), counted only while visitors may start.
 */

import { VISITOR_DEFS, VISIT_SCHEDULE } from '../../entities/visitor/visitor.data';
import type { VisitorId } from '../../entities/visitor/visitor.types';
import {
  pickVisitor,
  type RandomFn,
  type ScheduleContext,
} from '../../entities/visitor/visitorSchedule';
import type { VisitorScheduler } from '../game/visitorDirector.types';

/** The first act to have visitors, and the act from which two may be out at once (0-based). */
export const FIRST_VISITOR_ACT = 1;
export const TWO_LIVE_FROM_ACT = 2;

/** How many visitors may be on stage in act `act`. */
export function maxLiveInAct(act: number): number {
  if (act < FIRST_VISITOR_ACT) return 0;
  return act >= TWO_LIVE_FROM_ACT ? 2 : 1;
}

/** The cast for a show: the place's, cut to its treats in a player's first show. */
export function showCast(cast: readonly VisitorId[], firstShow: boolean): readonly VisitorId[] {
  const treats = cast.filter((id) => VISITOR_DEFS[id].kind === 'treat');
  return firstShow && treats.length > 0 ? treats : cast;
}

export class ShowVisitorSchedule implements VisitorScheduler {
  private _elapsedMs = 0;
  private _nextAtMs: number;
  private _last: VisitorId | null = null;
  private _sent = 0;

  constructor(
    private readonly _cast: readonly VisitorId[],
    private readonly _act: () => number,
    private readonly _random: RandomFn = Math.random,
  ) {
    this._nextAtMs = this._between(VISIT_SCHEDULE.firstDelayMs);
  }

  private _between(range: { readonly min: number; readonly max: number }): number {
    return range.min + this._random() * (range.max - range.min);
  }

  /** `ctx.started` is true while a visitor may start (the scene's say-so); the clock runs only then. */
  update(deltaMs: number, ctx: ScheduleContext): VisitorId | null {
    if (!ctx.started || ctx.frenzyActive) return null;
    this._elapsedMs += deltaMs;
    if (this._elapsedMs < this._nextAtMs) return null;
    if (ctx.liveCount >= maxLiveInAct(this._act())) return null;
    const treats = this._cast.filter((id) => VISITOR_DEFS[id].kind === 'treat');
    const pool = this._sent === 0 && treats.length > 0 ? treats : this._cast;
    const id = pickVisitor(pool, this._last, this._random);
    if (!id) return null;
    this._last = id;
    this._sent++;
    this._nextAtMs = this._elapsedMs + this._between(VISIT_SCHEDULE.gapMs);
    return id;
  }

  /** A visit that could not happen (nothing to sit on) asks to try again soon. */
  retrySoon(): void {
    this._nextAtMs = this._elapsedMs + VISIT_SCHEDULE.retryMs;
    this._last = null;
  }
}
