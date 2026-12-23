/**
 * How the band plays from moment to moment (the rules are `expressionRules.ts`): it keeps the splat
 * streak that lifts musicians to their ornaments, how long the player has been idle, and which musicians
 * are away for two bars after a lost heart. It never changes who has joined.
 */

import { resolveScore } from '../../../audio/scores';
import {
  barMs,
  liftedSeats,
  ornamentLift,
  ornamentedSeats,
  pickAway,
  seatCharges,
} from './expressionRules';
import { EXPRESSION, HURT } from './music.data';
import type { MusicMode } from './musicRules';

/** What the arrangement says this frame. */
export interface ExpressionFrame {
  readonly mode: MusicMode;
  readonly playing: readonly boolean[];
  readonly joinOrder: readonly number[];
  readonly hushed: boolean;
  readonly knockedOut: boolean;
}

export class Expression {
  private _ornamented: boolean[] = [];
  private _barMs = 2500;
  private _streak = 0;
  private _lastSplat = Number.NEGATIVE_INFINITY;
  private _liftCount = 0;
  private _liftUntil = Number.NEGATIVE_INFINITY;
  /** Musicians away after a lost heart, and when each comes back (ms). */
  private readonly _away = new Map<number, number>();

  constructor(private readonly _lowPower: boolean) {}

  /** A world opens with `total` seats: which of them have ornaments, and how long its bar is. */
  start(worldId: string, total: number, nowMs: number): void {
    const score = resolveScore(worldId);
    this._ornamented = ornamentedSeats(score, total);
    this._barMs = barMs(score);
    this._streak = 0;
    this._lastSplat = nowMs;
    this._liftCount = 0;
    this._liftUntil = Number.NEGATIVE_INFINITY;
    this._away.clear();
  }

  /** A splat (or an instrument hit) at `nowMs`: the streak grows or starts again. */
  splat(nowMs: number): void {
    this._streak = nowMs - this._lastSplat < EXPRESSION.streakGapMs ? this._streak + 1 : 1;
    this._lastSplat = nowMs;
    const lift = ornamentLift(this._streak, this._lowPower);
    if (lift <= 0) return;
    this._liftCount = Math.max(lift, nowMs < this._liftUntil ? this._liftCount : 0);
    this._liftUntil = nowMs + EXPRESSION.ornamentHoldMs;
  }

  /** A heart was lost: the newest musician playing now (`playing`) and not already away goes for two bars. Returns its seat, or null. */
  hurt(nowMs: number, joinOrder: readonly number[], playing: readonly boolean[]): number | null {
    this._expire(nowMs);
    if (this._away.size >= HURT.maxAway) return null;
    const heard = joinOrder.filter((seat) => playing[seat] || this._away.has(seat));
    const seat = pickAway(heard, new Set(this._away.keys()));
    if (seat !== null) this._away.set(seat, nowMs + HURT.awayBars * this._barMs);
    return seat;
  }

  /** Each seat's charge this frame. */
  charges(nowMs: number, f: ExpressionFrame): number[] {
    this._expire(nowMs);
    const lifted =
      nowMs < this._liftUntil
        ? liftedSeats(this._liftCount, f.joinOrder, this._ornamented, f.playing)
        : new Set<number>();
    return seatCharges({
      ...f,
      lifted,
      away: new Set(this._away.keys()),
      idleMs: nowMs - this._lastSplat,
    });
  }

  /** The musicians away now (the read-out). */
  away(): number[] {
    return [...this._away.keys()];
  }

  private _expire(nowMs: number): void {
    for (const [seat, until] of this._away) if (nowMs >= until) this._away.delete(seat);
  }
}
