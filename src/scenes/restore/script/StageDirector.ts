/**
 * script/: one thing at a time (docs/FINAL_STRATEGY.md, lane 4). The director hears each musician
 * come back and, through the beat queue, starts the next sketches fading in, pops the padlocks
 * (three verses), clears the sky, offers the gifts, parks the bus in verse three, opens the cage,
 * plays the bandleader's return and the chorus, boards the bus and sends it off. It never owns a
 * timer: the queue keeps its own clock from the frame's delta, and every arrival is the player's
 * step plus a fixed delay.
 */

import {
  BREATH_MS,
  BUS_LEAVE_MS,
  BUS_WAIT_MS,
  CHORUS_MIN_MS,
  FLOOD_MS,
  LEADER_LEAP_MS,
  NEXT_FADE_DELAY_MS,
  NEXT_FADE_IN_MS,
  PADLOCK_BEAT_MS,
  SKY_FLOOD_SHARE,
} from '../restore.data';
import type {
  Beat,
  BeatKind,
  CastMember,
  RestorePorts,
  RestoreRun,
  RestoreMark,
  ScriptPort,
  Want,
} from '../restore.types';
import type { RestoreBus } from '../restoreBus';
import { BeatQueue } from './beatQueue';
import { openLoopRule, wantsInView, type LoopSnapshot } from './openLoopRule';
import { CAGE_OPEN_BEAT_MS, PADLOCK_COUNT } from './script.data';
import { finishVerse, skipToMark } from './scriptDebug';
import {
  busShouldArrive,
  fadedShown,
  hiddenInVerse,
  padlockDue,
  seatsToShow,
  stagePlan,
  type StagePlan,
} from './stagePlan';

/** What the director needs of the scene: the run, the bus and the ports (so tests need no Phaser). */
export interface ScriptContext {
  readonly run: RestoreRun;
  readonly bus: RestoreBus;
  readonly ports: RestorePorts;
}

export class StageDirector implements ScriptPort {
  private readonly _plan: StagePlan;
  private readonly _queue: BeatQueue;
  private _fadeQueued = false;
  private _padlockQueued = false;
  private _busQueued = false;
  private _chorusDone = false;
  private _boarded = false;

  private readonly _onBack = (e: { member: CastMember }): void => this._back(e.member);
  private readonly _onLeaderBack = (): void => this._leaderBack();
  private readonly _onGiftOpened = (): void => this._tryBoard();
  private readonly _onOpeningDone = (): void => this._queueFade(0);

  constructor(private readonly _ctx: ScriptContext) {
    this._plan = stagePlan(_ctx.run.placeIndex, _ctx.run.musicians);
    this._queue = new BeatQueue({
      onStart: (b) => _ctx.bus.emit('beat', { kind: b.kind, phase: 'start' }),
      onEnd: (b) => {
        this._beatEnded(b);
        _ctx.bus.emit('beat', { kind: b.kind, phase: 'end' });
      },
    });
  }

  get busy(): boolean {
    return this._queue.busy;
  }

  start(): void {
    this._ctx.bus
      .on('back', this._onBack)
      .on('leaderBack', this._onLeaderBack)
      .on('giftOpened', this._onGiftOpened)
      .on('openingDone', this._onOpeningDone);
  }

  update(_time: number, delta: number): void {
    this._queue.update(delta);
  }

  destroy(): void {
    this._ctx.bus
      .off('back', this._onBack)
      .off('leaderBack', this._onLeaderBack)
      .off('giftOpened', this._onGiftOpened)
      .off('openingDone', this._onOpeningDone);
  }

  queue(beat: Beat): void {
    this._queue.enqueue(beat);
  }

  wantInView(): Want | null {
    return wantsInView(this._snapshot())[0] ?? null;
  }

  finishStage(): void {
    finishVerse(this._host());
  }

  skipTo(mark: RestoreMark): void {
    skipToMark(this._host(), mark);
  }

  private _host(): Parameters<typeof finishVerse>[0] {
    const { run, ports } = this._ctx;
    return { run, ports, plan: this._plan, flush: () => this._queue.flush() };
  }

  private _snapshot(): LoopSnapshot {
    const { run, ports } = this._ctx;
    return {
      faded: fadedShown(ports.cast.members.map((m) => m.state)),
      giftWaiting: ports.gifts.waiting,
      leader: run.leader,
      bus: ports.travel.state,
    };
  }

  /** A beat that closes a loop first makes sure the next want is in view (law 6). */
  private _beat(
    kind: BeatKind,
    ms: number,
    closes: boolean,
    run: () => void,
    offer: { afterMs?: number; gift?: boolean } = {},
  ): Beat {
    return {
      kind,
      ms,
      closes,
      ...(offer.afterMs === undefined ? {} : { afterMs: offer.afterMs }),
      run: () => {
        if (closes && openLoopRule(kind, this._snapshot(), offer.gift === true).fix === 'arriveBus')
          this._ctx.ports.travel.arrive();
        run();
      },
    };
  }

  private _back(member: CastMember): void {
    const { ports } = this._ctx;
    ports.leader.hop();
    this._checkBus();
    this._checkPadlock(member);
    if (!this._padlockQueued) this._queueFade(NEXT_FADE_DELAY_MS);
  }

  private _queueFade(afterMs: number): void {
    const { run, ports } = this._ctx;
    const states = ports.cast.members.map((m) => m.state);
    if (this._fadeQueued || !hiddenInVerse(this._plan, run.stage, states)) return;
    this._fadeQueued = true;
    this._queue.enqueue(this._beat('fadeIn', 0, false, () => this._fadeIn(), { afterMs }));
  }

  private _fadeIn(): void {
    const { run, ports } = this._ctx;
    this._fadeQueued = false;
    const seats = seatsToShow(
      this._plan,
      run.stage,
      run.placeIndex,
      ports.cast.members.map((m) => m.state),
    );
    if (seats.length > 0) ports.cast.show(seats, NEXT_FADE_IN_MS);
  }

  private _checkBus(): void {
    const { run, ports } = this._ctx;
    if (this._busQueued || ports.travel.state !== 'away') return;
    if (!busShouldArrive(this._plan, run.stage, ports.cast.backCount())) return;
    this._busQueued = true;
    this._queue.enqueue(this._beat('busArrives', 0, false, () => ports.travel.arrive()));
  }

  private _checkPadlock(from: CastMember): void {
    const { run, ports } = this._ctx;
    if (this._padlockQueued || !padlockDue(this._plan, run.stage, ports.cast.backCount())) return;
    this._padlockQueued = true;
    this._queue.enqueue(
      this._beat('padlock', PADLOCK_BEAT_MS, true, () => this._padlock(from), {
        gift: run.placeIndex === 0 && run.stage === 0,
      }),
    );
  }

  private _padlock(from: CastMember): void {
    const { run, bus, ports } = this._ctx;
    const index = run.stage;
    this._padlockQueued = false;
    run.stage = (index + 1) as 1 | 2 | 3;
    run.padlocks = run.stage;
    bus.emit('stageDone', { stage: run.stage });
    bus.emit('padlock', { index });
    ports.leader.padlockBeat(index, { x: from.x, y: from.y });
    if (run.placeIndex === 0 && index === 0) ports.gifts.offer('padlock');
    if (index === 1) ports.wash.floodBand(0, SKY_FLOOD_SHARE, FLOOD_MS);
    if (run.stage >= PADLOCK_COUNT) {
      this._queue.enqueue(
        this._beat('cageOpen', CAGE_OPEN_BEAT_MS, true, () => ports.leader.openCage()),
      );
    } else {
      this._queue.enqueue(this._beat('breath', BREATH_MS, false, () => undefined));
      this._queueFade(0);
    }
    this._checkBus();
    this._checkPadlock(from);
  }

  private _leaderBack(): void {
    const { bus, ports } = this._ctx;
    this._queue.enqueue(
      this._beat(
        'leaderBack',
        LEADER_LEAP_MS,
        true,
        () => {
          bus.emit('chorus');
          ports.gifts.offer('finale');
        },
        { gift: true },
      ),
    );
    this._queue.enqueue(
      this._beat('chorus', Math.max(0, CHORUS_MIN_MS - LEADER_LEAP_MS), false, () => undefined),
    );
  }

  private _beatEnded(beat: Beat): void {
    if (beat.kind !== 'chorus') return;
    this._chorusDone = true;
    this._tryBoard();
  }

  /** After the chorus and once the gift is open, the door opens; it leaves by itself `BUS_WAIT_MS` later. */
  private _tryBoard(): void {
    const { ports, run } = this._ctx;
    if (!this._chorusDone || this._boarded || run.leaving || ports.gifts.waiting) return;
    this._boarded = true;
    if (ports.travel.state === 'away') ports.travel.arrive();
    ports.travel.board();
    this._queue.enqueue(
      this._beat('busLeaves', BUS_LEAVE_MS, true, () => ports.travel.leave(), {
        afterMs: BUS_WAIT_MS,
      }),
    );
  }
}
