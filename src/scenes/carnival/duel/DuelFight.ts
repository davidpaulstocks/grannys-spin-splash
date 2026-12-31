/**
 * One live duel: the rules' state, the round's plan and the parts that show it. Everything a package
 * reports or asks goes through here. No Phaser; the real world comes in through `DuelWorld`.
 */

import type { DuelEvent, DuelPart, Question, QuestionKind } from './duel.types';
import { RETURN_HIT_PX } from './duel.data';
import type { HitIn } from './duelHits';
import {
  answerDuel,
  cancelDuel,
  endDuel,
  goldLeftMs,
  goldUp,
  hitDuel,
  hitShieldDuel,
  landDuel,
  newDuel,
  stepDuel,
  type DuelCtx,
  type DuelState,
  type DuelStep,
} from './duelRules';
import { sparesLast } from './spare';
import { planFor, type DuelPlan } from './ladder';

/** What a duel reads from the game. */
export interface DuelWorld {
  /** The player's stage, 1-based. */
  readonly stage: number;
  readonly maxHp: number;
  readonly kinds: readonly QuestionKind[];
  hp(): number;
  /** Knock-outs in this world so far. */
  knockOuts(): number;
  /** The page is too slow for timing. */
  slow(): boolean;
  rng(): number;
}

export class DuelFight {
  private _s: DuelState;
  private _plan: DuelPlan;
  private _parts: readonly DuelPart[] = [];
  private readonly _queue: DuelEvent[] = [];

  constructor(private readonly _w: DuelWorld) {
    this._plan = this._planNow();
    this._s = newDuel(this._plan);
  }

  /** The parts that are told of every event, in this order. */
  setParts(parts: readonly DuelPart[]): void {
    this._parts = parts;
  }

  get stage(): number {
    return this._w.stage;
  }

  /** The round's plan: it changes only between two rounds. */
  get plan(): DuelPlan {
    return this._plan;
  }

  get state(): DuelState {
    return this._s;
  }

  /** The question being asked now, or null. */
  get question(): Question | null {
    const b = this._s.beat;
    return b === 'windup' || b === 'flight' || b === 'returned' ? this._s.q : null;
  }

  /** He is dazed: every hit is a heavy blow. */
  get open(): boolean {
    return this._s.beat === 'open';
  }

  /** Something gold can be hit now, and the time left to do it, ms. */
  get gold(): boolean {
    return goldUp(this._s);
  }

  get goldLeftMs(): number {
    return goldLeftMs(this._s);
  }

  /** A blow now would not take her last heart. */
  get spares(): boolean {
    return sparesLast(this._s, this._plan);
  }

  /** How close a throw must come to the gold thing, px. */
  circlePx(finger: boolean): number {
    return (finger ? RETURN_HIT_PX.finger : RETURN_HIT_PX.mouse) * this._plan.circleScale;
  }

  /** One frame of the fight: returns what it takes from him (the finishing return; else 0). */
  step(dt: number): number {
    this._replan();
    return this._take(stepDuel(this._s, dt * 1000, this._ctx()));
  }

  /** Every frame, his fall included. */
  updateParts(dt: number): void {
    for (const p of this._parts) p.update?.(dt);
  }

  /** The gold thing was hit; `leftMs` is its own time to the blow, when it knows better. False: there was no question. */
  answer(leftMs?: number): boolean {
    const r = answerDuel(this._s, leftMs);
    this._take(r);
    return r.events.length > 0;
  }

  /** The blow reached Granny. */
  landed(): void {
    this._take(landDuel(this._s, this._ctx()));
  }

  /** A hit on him: returns what it takes, in his hit points. */
  hit(hit: HitIn): number {
    const r = hitDuel(this._s, hit, this._ctx());
    this._take(r);
    return r.damage;
  }

  /** A throw met his shield. False: it was not up. */
  hitShield(): boolean {
    const r = hitShieldDuel(this._s);
    this._take(r);
    return r.events.length > 0;
  }

  /** A retry or a gloat: the air clears, the next round is `delayMs` away and the ladder is read again. */
  cancel(delayMs: number): void {
    this._plan = this._planNow();
    this._take(cancelDuel(this._s, delayMs, this._plan));
  }

  end(): void {
    this._take(endDuel(this._s));
  }

  destroy(): void {
    this.end();
    for (const p of this._parts) p.destroy?.();
    this._parts = [];
  }

  private _planNow(): DuelPlan {
    return planFor(this._w.stage, this._w.knockOuts(), this._w.slow());
  }

  private _replan(): void {
    if (this._s.beat === 'rest' && this._s.series.length === 0) this._plan = this._planNow();
  }

  private _ctx(): DuelCtx {
    const { maxHp, kinds, rng } = this._w;
    return { plan: this._plan, hp: this._w.hp(), maxHp, kinds, rng };
  }

  /**
   * The state is set before anyone is told, so a part may ask or report from inside `on`; what that sets
   * off waits its turn, so every part hears the same things in the same order.
   */
  private _take(r: DuelStep): number {
    this._s = r.s;
    const damage = r.events.reduce((d, e) => d + (e.type === 'struck' ? e.damage : 0), 0);
    const telling = this._queue.length > 0;
    this._queue.push(...r.events);
    if (telling) return damage;
    try {
      for (let e = this._queue[0]; e; e = this._queue[0]) {
        for (const p of this._parts) p.on?.(e);
        this._queue.shift();
      }
    } finally {
      // A part that threw must not silence the rest of the fight.
      this._queue.length = 0;
    }
    return damage;
  }
}
