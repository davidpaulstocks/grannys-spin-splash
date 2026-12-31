/**
 * The earned spin from the wheel's arrival to its landing, on the sequence's clock (no Phaser,
 * unit-tested): the waiting wheel turns, a press winds it back, letting go spins it, and with no press it
 * pulls itself at the end of the ready window (`WAIT.pullMs`). A press that came as the wheel swung up and is
 * still held when it is up is the pull. A press during the spin runs a last short easing. Nothing
 * here can change the winner.
 */

import { CHARGE, PRESS } from '../../reward/reward.data';
import { pressAct, timesFor, type PressAct, type SpinLook } from '../../reward/rewardRules';
import { SETTLE_AT } from '../upliftRules';
import { pegsPassed } from '../wheelFrame';
import { cardsPerS, landingNext, spinAngle, type Finish, type SpinPlan } from './finishRules';
import { pegTimes } from './pegTimes';
import { powerLook, selfPull } from './powerRules';
import { chargeFor, drawnK, planSpin, windOf } from './pullRules';
import { PULL, SPIN } from './spin.data';

export interface SpinRunInput {
  readonly n: number;
  readonly winner: number;
  readonly finish: Finish;
  readonly first: boolean;
  readonly reduced: boolean;
  /** When the wheel starts to swing up and when it is up, on the clock. */
  readonly startMs: number;
  readonly upMs: number;
}

/** The win moment's clock held while the wheel runs on its own: never past `holdAt` until `open`, then on from it whenever the wheel landed. */
export const heldClock = (t: number, dtMs: number, holdAt: number, open: boolean): number =>
  open ? Math.max(t, holdAt) + dtMs : Math.min(holdAt, t + dtMs);

export type RunBeat = 'arrive' | 'ready' | 'spin' | 'landed';

export class SpinRun {
  /** The charge it was let go with, and what that made of the spin (null before). */
  charge = 0;
  look: SpinLook | null = null;
  /** Each peg's time, ms after `spunAt`. */
  pegs: readonly number[] = [];
  spunAt = 0;
  private _ms: number;
  private _plan: SpinPlan | null = null;
  private _pullAt: number | null = null;
  private _self = false;
  private _early = false;
  private _hold = 0;
  private _drag = 0;

  constructor(private readonly _i: SpinRunInput) {
    this._ms = _i.startMs;
  }

  get beat(): RunBeat {
    if (this._plan) return this._ms >= this.spunAt + this._plan.ms ? 'landed' : 'spin';
    return this._ms < this._i.upMs ? 'arrive' : 'ready';
  }

  get plan(): SpinPlan | null {
    return this._plan;
  }

  private get _readyEnd(): number {
    return this._i.upMs + timesFor(this._i.first).readyMs;
  }

  /** What is left of the ready window, 1 to 0. */
  get readyLeft(): number {
    const k = (this._readyEnd - this._ms) / (this._readyEnd - this._i.upMs);
    return Math.min(1, Math.max(0, k));
  }

  /** How far through the arrival, 0 to 1. */
  get arriveK(): number {
    const { startMs, upMs } = this._i;
    return upMs <= startMs ? 1 : Math.min(1, (this._ms - startMs) / (upMs - startMs));
  }

  /** The player's own press is on the knob. */
  get pulling(): boolean {
    return this._pullAt !== null && !this._self && !this._plan;
  }

  /** The wheel is drawing its own knob, or let it go by itself with no press. */
  get byItself(): boolean {
    return this._self;
  }

  /** How far the knob is drawn, 0 to 1. */
  get drawn(): number {
    if (this._pullAt === null || this._plan) return 0;
    const held = this._ms - this._pullAt;
    const own = selfPull(this._i.first);
    return this._self ? own.charge * Math.min(1, held / own.ms) : drawnK(held, this._drag);
  }

  /** What the cards show (`nextShown`): other worlds flick past until the last turn, then each card is the ring's own before it comes back into sight; at once on a hurried wheel. */
  get settleK(): number {
    const q = this._plan;
    if (!q) return 0;
    if (q.finish === 'land') return 1;
    return q.to - this.angle <= SPIN.ownTurns * Math.PI * 2 ? SETTLE_AT : SETTLE_AT / 2;
  }

  get angle(): number {
    if (this._plan) return spinAngle(this._plan, this._ms - this.spunAt);
    if (this._pullAt !== null) return this._hold - windOf(this.drawn);
    return (SPIN.idleSpeed * (this._ms - this._i.startMs)) / 1000;
  }

  /** Cards passing the pointer a second. */
  get speed(): number {
    if (this._plan) return cardsPerS(this._plan, this._ms - this.spunAt);
    return this._pullAt === null ? (SPIN.idleSpeed * this._i.n) / (Math.PI * 2) : 0;
  }

  /** Pegs that have gone by: grows by one at each tick, waiting or spinning. */
  get ticks(): number {
    if (!this._plan) return this._pullAt === null ? pegsPassed(this.angle, this._i.n) : 0;
    const into = this._ms - this.spunAt;
    return this.pegs.filter((t) => t <= into).length;
  }

  /** Brings the run up to `ms`; true on the call that lets the wheel go by itself. */
  step(ms: number): boolean {
    this._ms = Math.max(this._ms, ms);
    if (this._plan) return false;
    const end = this._readyEnd;
    const own = selfPull(this._i.first);
    if (this._early && this.beat === 'ready') this._grab();
    if (this._pullAt === null && this._ms >= end - own.ms) {
      this._hold = (SPIN.idleSpeed * (end - own.ms - this._i.startMs)) / 1000;
      this._pullAt = end - own.ms;
      this._self = true;
    }
    if (this._pullAt === null) return false;
    const due = this._self ? end : this._pullAt + CHARGE.fullMs + PULL.overMs;
    if (this._ms < due) return false;
    this._letGo(this._self ? own.charge : 1, this._ms);
    return true;
  }

  /** A press at the last step's time; what it did. */
  press(): PressAct {
    const beat = this.beat;
    this._early = beat === 'arrive';
    if (beat === 'arrive' || beat === 'landed' || this.pulling) return 'nothing';
    const act = pressAct(beat, beat === 'spin' ? this._ms - this.spunAt : 0);
    if (act === 'pull') this._grab();
    else if (act === 'landWheel') return this._hurry() ? act : 'nothing';
    return act;
  }

  private _grab(): void {
    this._hold = this.angle;
    this._pullAt = this._ms;
    this._self = this._early = false;
    this._drag = 0;
  }

  /** The finger is `px` below where it went down. */
  drag(px: number): void {
    if (this.pulling) this._drag = Math.max(0, px);
  }

  /** The press is let go; true when that spins the wheel. */
  release(): boolean {
    this._early = false;
    if (!this.pulling || this._pullAt === null) return false;
    this._letGo(chargeFor(this._ms - this._pullAt, this._drag), this._ms);
    return true;
  }

  private _letGo(charge: number, at: number): void {
    const { n, winner, finish, first, reduced } = this._i;
    const from = this.angle;
    this.charge = charge;
    this.look = powerLook(charge, first, reduced, this._self);
    this._start(planSpin(this.look, { n, winner, from, finish, reduced }), at);
  }

  private _hurry(): boolean {
    const q = this._plan;
    if (!q || this.spunAt + q.ms - this._ms <= PRESS.spinLandMs) return false;
    const from = this.angle;
    const to = landingNext(q.n, this._i.winner, from, q.to);
    this._start({ from, to, ms: PRESS.spinLandMs, n: q.n, finish: 'land' }, this._ms);
    return true;
  }

  private _start(plan: SpinPlan, at: number): void {
    this._plan = plan;
    this.spunAt = at;
    this.pegs = pegTimes(plan);
  }
}
