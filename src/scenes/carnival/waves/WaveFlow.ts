/**
 * One wave's beginning, middle and end as a state machine (pure, unit-tested): an intro (spawning
 * waits), the run (things thrown on the shape's schedule until the quota is out and gone, or the
 * clock ends it), the clear (the stamp), a breather and a tease of the next wave. It says how many
 * things to throw each step and which beat just began; it never draws.
 */

import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { SUB_BOSS_AT_MS } from '../carnival.data';
import { groupSchedule } from './formationRules';
import { shapeSchedule } from './waveShapes';
import { MAX_EMPTY_MS, WAVE_BEATS, type ShapeId } from './waveThemes.data';
import { WASH } from './waveWash.data';
import { wallStep } from './wallClock';
import { earnedOn, lastWaveClear } from '../earned/earnedRules';
import { spectacleNow } from '../spectacle/spectacleRules';
import { armBunch, bunchClock, tickBunchClock } from './bunchHold';
import {
  bunchDue,
  bunchGapMs,
  bunchSize,
  thinAction,
  thinTime,
  waveFlowEnabled,
} from './thinRules';
import { visibleKnown, visibleOr } from './thinView';
import { THIN } from './thin.data';
import { view } from '../../../utils/view';

export type FlowPhase = 'intro' | 'run' | 'clear' | 'breather' | 'tease';
/** A beat that has just begun (the intro beat fires even when spawning does not wait for it). */
export type FlowEvent = FlowPhase;

export interface FlowSetup {
  /** Things the wave throws (a sub-boss may add more). */
  readonly quota: number;
  /** The wave's spawn gap, ms: the shape stretches it. */
  readonly gapMs: number;
  readonly shape: ShapeId;
  /** How long nothing is thrown at the start, ms (0: throw at once, the intro shows over the play). */
  readonly introHoldMs: number;
  /** The last wave of the lap: the boss follows, there is no tease. */
  readonly lastWave: boolean;
  /** The first this many throws come at once (the run's first wave opens with action). */
  readonly openBurst: number;
  /** The clock ends the run after this long, ms (default `WAVE_BEATS.timeoutMs`; the first worlds' are shorter). */
  readonly timeoutMs?: number;
  /** How many throws arrive together as one formation (default 1: each by itself). */
  readonly group?: number;
  /** The swarm: the next throw comes at once whenever fewer than this are alive (default 1: only an empty wall is pulled forward). */
  readonly minAlive?: number;
  /** The clear, breather and tease lengths, ms (default: the ceremony's; the `simple` arm flows on). */
  readonly beats?: {
    readonly clearMs: number;
    readonly breatherMs: number;
    readonly teaseMs: number;
  };
}

export interface FlowStep {
  /** Things to throw this step. */
  readonly due: number;
  readonly events: readonly FlowEvent[];
  /** The wave is wholly over; the next beat (a wave or the boss) may begin. */
  readonly done: boolean;
  /** How the run ended, set with the 'clear' event. */
  readonly reason?: 'quota' | 'time';
}

export class WaveFlow {
  phase: FlowPhase;
  /** Ms in the current phase. */
  phaseMs = 0;
  /** Ms of the run (wall clock). */
  runMs = 0;
  /** Things thrown so far, sub-boss included. */
  thrown = 0;
  private _extra = 0;
  private _clock = 0;
  private _idx = 0;
  private _pending = 0;
  private _since = 0;
  private _holdUntil = 0;
  private _thinMs = 0;
  private _events: FlowEvent[];
  private readonly _times: readonly number[];

  constructor(readonly setup: FlowSetup) {
    this._times = groupSchedule(
      shapeSchedule(setup.shape, setup.quota, setup.gapMs, setup.openBurst),
      setup.group ?? 1,
    );
    this.phase = setup.introHoldMs > 0 ? 'intro' : 'run';
    this._events = this.phase === 'run' ? ['intro', 'run'] : ['intro'];
  }

  /** Things the wave throws in all (the quota and any sub-boss added). */
  get quota(): number {
    return this.setup.quota + this._extra;
  }

  /**
   * A thing thrown outside the schedule (a set piece, a big moment's targets) that the wave must also
   * see cleared. The wash does not take stragglers for `holdMs` more: a set piece is given its whole act.
   */
  noteExtra(holdMs = 0): void {
    this._extra++;
    this.thrown++;
    this._since = 0;
    this._holdUntil = Math.max(this._holdUntil, this.runMs + holdMs);
  }

  /** The length of the current phase, ms (0 for the run, which has none). */
  get phaseLen(): number {
    if (this.phase === 'intro') return this.setup.introHoldMs;
    const beats = this.setup.beats ?? WAVE_BEATS;
    if (this.phase === 'clear') return beats.clearMs;
    // The last wave has no breather: the boss lands straight over the wash.
    if (this.phase === 'breather') return this.setup.lastWave ? 0 : beats.breatherMs;
    return this.phase === 'tease' ? beats.teaseMs : 0;
  }

  /**
   * Steps by `dtMs`. `alive` is what is on the wall, `room` how many more it may take now, `pace`
   * the tempo lock's pace (the schedule runs faster or slower with it).
   */
  step(gameMs: number, alive: number, room: number, pace: number): FlowStep {
    const dtMs = wallStep(gameMs, performance.now());
    const events = this._events;
    this._events = [];
    let due = 0;
    let done = false;
    let reason: FlowStep['reason'];
    this.phaseMs += dtMs;
    if (this.phase === 'intro') {
      if (this.phaseMs >= this.setup.introHoldMs) this._go('run', events);
    } else if (this.phase === 'run') {
      this.runMs += dtMs;
      this._clock += dtMs * pace;
      while (this._idx < this._times.length && (this._times[this._idx] ?? 0) <= this._clock) {
        this._pending++;
        this._idx++;
      }
      // An empty wall is pulled toward its next throw: it never stands empty for long (a swarm's wall, never thin).
      if (
        alive < (this.setup.minAlive ?? 1) &&
        this._pending === 0 &&
        this._idx < this._times.length
      )
        this._clock = Math.max(
          this._clock,
          (this._times[this._idx] ?? 0) -
            (this.setup.minAlive ? 0 : pick<number>(MAX_EMPTY_MS, CALM_WAVES.emptyMs)),
        );
      // WP8 (the lively Garden): a thin field, in view and in the open, is never left thin (the next throws now, or the wave ends).
      const wp8 = spectacleNow() && waveFlowEnabled() && visibleKnown();
      let thin: 'none' | 'pull' | 'end' = 'none';
      if (wp8) {
        const seen = visibleOr(alive);
        thin = thinAction({
          visible: seen,
          pending: this._pending,
          thinMs: this._thinMs,
          scheduleLeft: this._idx < this._times.length,
        });
        this._thinMs = thinTime(seen, this._thinMs, dtMs);
        // The stage's cap counts what is off screen or behind cover: a starved field may take a few more regardless.
        if (this._thinMs >= THIN.graceMs) room = Math.max(room, THIN.starvedRoom);
        if (thin === 'pull') {
          this._clock = Math.max(this._clock, this._times[this._idx] ?? 0);
          while (this._idx < this._times.length && (this._times[this._idx] ?? 0) <= this._clock) {
            this._pending++;
            this._idx++;
          }
          this._thinMs = 0;
        }
      }
      // The bunch's time has come: it goes first if the stage has room for all of it, else the ordinary throws hold until it has.
      const size = bunchSize(view.portrait);
      if (wp8) tickBunchClock(dtMs);
      const bunchTime =
        wp8 &&
        (!this.allOut || !this.setup.lastWave) &&
        bunchClock().sinceMs >= bunchGapMs(bunchClock().n);
      const bunchNow =
        bunchTime && bunchDue(bunchClock().sinceMs, bunchGapMs(bunchClock().n), room, size, false);
      const open = bunchTime ? (bunchNow ? room - size : 0) : room;
      due = Math.min(this._pending, Math.max(0, open));
      // A swarm throws whole bunches (a crowd thrown a creature at a time never chains): what does not fit waits.
      const bunch = this.setup.minAlive ? (this.setup.group ?? 1) : 1;
      if (bunch > 1 && due < this._pending) due -= due % bunch;
      this._pending -= due;
      this.thrown += due;
      if (bunchNow) {
        armBunch(due, size);
        due += size;
        this._extra += size;
        this.thrown += size;
      }
      this._since = due > 0 ? 0 : this._since + dtMs;
      const out = this._idx >= this._times.length && this._pending === 0;
      const clean = alive === 0 && this._since >= WAVE_BEATS.settleMs;
      // A straggler or two left a while after the last throw do not hold the wave open: the wash takes them.
      const stragglers =
        alive <= WASH.maxLeft &&
        this._since >= WASH.straggleMs &&
        this.runMs >= Math.max(SUB_BOSS_AT_MS, this._holdUntil);
      if (earnedOn(this.setup.lastWave)) {
        // The earned boss: the last wave ends only when the player has emptied the field.
        if (this.runMs >= (this.setup.timeoutMs ?? WAVE_BEATS.timeoutMs)) this._stopThrowing();
        const settleMs = WAVE_BEATS.settleMs;
        if (
          lastWaveClear({ out, alive, sinceMs: this._since, settleMs }) ||
          (out && thin === 'end')
        )
          reason = 'quota';
      } else if (out && (clean || stragglers || thin === 'end')) {
        reason = 'quota';
      } else if (this.runMs >= (this.setup.timeoutMs ?? WAVE_BEATS.timeoutMs)) {
        reason = 'time';
      }
      if (reason) this._go('clear', events);
    } else if (this.phaseMs >= this.phaseLen) {
      if (this.phase === 'clear') this._go('breather', events);
      else if (this.phase === 'breather' && !this.setup.lastWave) this._go('tease', events);
      else done = true;
    }
    return { due, events, done, ...(reason ? { reason } : {}) };
  }

  /** The earned last wave is down to popping what is left (nothing more is thrown): the boss is on his way. */
  get lastOnes(): boolean {
    return earnedOn(this.setup.lastWave) && this.phase === 'run' && this.allOut;
  }

  /** Everything has been thrown (the schedule is out and nothing waits). */
  get allOut(): boolean {
    return this._idx >= this._times.length && this._pending === 0;
  }

  /** The clock has run out on the earned last wave: nothing more is thrown, what is left must be popped. */
  private _stopThrowing(): void {
    this._idx = this._times.length;
    this._pending = 0;
  }

  private _go(phase: FlowPhase, events: FlowEvent[]): void {
    this.phase = phase;
    this.phaseMs = 0;
    events.push(phase);
  }
}
