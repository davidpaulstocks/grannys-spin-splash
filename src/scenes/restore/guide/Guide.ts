/**
 * guide/: one glow, one hand (lane 6). The next faded thing glows; after `HINT_AFTER_MS` with no
 * soak gained anywhere the painted glove mimes three scrubs over it; on desktop a mouse picture
 * with a lit button invites the first click; after `NUDGE_AFTER_MS` of stillness the bandleader
 * sniffles once. Nothing else teaches, and nothing here completes or starts anything (law 3).
 */

import { LOW_POWER } from '../../../config';
import { view } from '../../../utils/view';
import {
  CALL_AFTER_MS,
  HINT_AFTER_MS,
  NUDGE_AFTER_MS,
  STILL_HAND_WINDOW_MS,
} from '../restore.data';
import type { AttentionKind, GuidePort, Point, RestoreContext } from '../restore.types';
import { ClickHint } from './ClickHint';
import { CALL_GRANT_MS, FALLBACK_HAND_RISE_PX, LEADER_GLOW_GROW } from './guide.data';
import { clickHintShowing, glowTarget, handDue } from './guideRules';
import { HintHand } from './HintHand';
import { NextGlow } from './NextGlow';
import { PointerStill } from './stillnessPointer';
import { StillnessWatch } from './stillnessWatch';

interface Mark {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly halfW: number;
  readonly halfH: number;
}

export class Guide implements GuidePort {
  private readonly _glow: NextGlow;
  private readonly _hand: HintHand;
  private readonly _click: ClickHint;
  private readonly _still = new StillnessWatch(HINT_AFTER_MS, NUDGE_AFTER_MS);
  private readonly _pointer = new PointerStill();
  private readonly _held = new Set<AttentionKind>();
  private _openedAt = 0;
  private _callUntil = -1;
  private _called = false;
  private _last: Point | null = null;
  private _firstBackAt: number | null = null;
  private _pressed = false;
  private _wasOpening = true;
  private readonly _onLand = (p: Point): void => {
    this._last = { x: p.x, y: p.y };
  };
  private readonly _onBack = (): void => {
    this._firstBackAt ??= this._ctx.scene.time.now;
  };
  private readonly _onPress = (): void => {
    this._pressed = true;
  };

  constructor(private readonly _ctx: RestoreContext) {
    this._glow = new NextGlow(_ctx.scene);
    this._hand = new HintHand(_ctx.scene);
    this._click = new ClickHint(_ctx.scene);
  }

  get glows(): number {
    return this._glow.visible ? 1 : 0;
  }

  get hands(): number {
    return (this._hand.visible ? 1 : 0) + (this._click.visible ? 1 : 0);
  }

  start(): void {
    this._reopen(this._ctx.scene.time.now);
    this._ctx.bus.on('land', this._onLand);
    this._ctx.bus.on('back', this._onBack);
    this._ctx.input.on('press', this._onPress);
  }

  update(time: number, delta: number): void {
    const { ports, run } = this._ctx;
    if (ports.opening.running) {
      this._wasOpening = true;
      this._reopen(time);
    } else if (this._wasOpening) {
      this._wasOpening = false;
      this._reopen(time);
    }
    const mark = run.leaving || ports.opening.running ? null : this._mark();
    this._showGlow(mark, time, delta);
    const reading = this._still.read(time, run.lastSoakAt);
    const at = this._pointerAt();
    const stillMs = this._pointer.read(time, at.x, at.y);
    const due = handDue({
      idleMs: Math.max(0, time - Math.max(run.lastSoakAt, this._openedAt)),
      stillMs,
      sinceOpenMs: time - this._openedAt,
      placeIndex: run.placeIndex,
      soakedSinceOpen: run.lastSoakAt > this._openedAt,
    });
    const handOn = mark !== null && due && this._glow.visible && this._grant('hand');
    if (handOn && mark) {
      this._hand.show(mark.x, mark.y, Math.min(mark.halfW, mark.halfH), delta, at);
    } else this._dropHand();
    this._call(time, stillMs, mark);
    this._showClick(time, delta, !handOn && !run.leaving);
    if (reading.nudge && !run.leaving) ports.leader.sniffle();
  }

  destroy(): void {
    this._ctx.bus.off('land', this._onLand);
    this._ctx.bus.off('back', this._onBack);
    this._ctx.input.off('press', this._onPress);
    this._glow.destroy();
    this._hand.destroy();
    this._click.destroy();
    this._held.clear();
  }

  /** Starts the stillness counts afresh (the opening has ended, a place has begun). */
  private _reopen(time: number): void {
    const at = this._pointerAt();
    this._still.reset(time);
    this._pointer.reset(time, at.x, at.y);
    this._openedAt = time;
  }

  /** Where the pointer is; before any input, the rig's muzzle (the hand glides from Granny's hands). */
  private _pointerAt(): Point {
    const { input, rigSlot } = this._ctx;
    if (input.hasAimed()) return input.getPointer();
    return rigSlot.rig?.muzzle() ?? { x: view.centreX, y: view.bottom - FALLBACK_HAND_RISE_PX };
  }

  /**
   * After `CALL_AFTER_MS` of a still pointer in the first minute, the glowing musician gives one
   * small call (a pulse and a ripple), once per stillness; moving the pointer re-arms it.
   */
  private _call(time: number, stillMs: number, mark: Mark | null): void {
    if (time >= this._callUntil) this._give('pop');
    if (stillMs < CALL_AFTER_MS / 2) this._called = false;
    const seat = mark && mark.id.startsWith('seat') ? Number(mark.id.slice(4)) : -1;
    const due =
      !this._called &&
      seat >= 0 &&
      stillMs >= CALL_AFTER_MS &&
      time - this._openedAt < STILL_HAND_WINDOW_MS;
    if (!due || !this._grant('pop')) return;
    this._called = true;
    this._callUntil = time + CALL_GRANT_MS;
    this._ctx.ports.cast.call(seat);
  }

  /** The thing to mark now: the next faded musician, else the open cage's bandleader. */
  private _mark(): Mark | null {
    const { cast, leader } = this._ctx.ports;
    const m = glowTarget(cast.members, this._last);
    if (m) return { id: `seat${m.seat}`, x: m.x, y: m.y, halfW: m.r, halfH: m.r };
    if (leader.state !== 'open' && leader.state !== 'soaking') return null;
    const box = leader.cageBox();
    return {
      id: 'leader',
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      halfW: (box.width / 2) * LEADER_GLOW_GROW,
      halfH: (box.height / 2) * LEADER_GLOW_GROW,
    };
  }

  private _showGlow(mark: Mark | null, time: number, delta: number): void {
    if (mark && this._grant('glow')) {
      this._glow.show(mark.id, mark.x, mark.y, mark.halfW, mark.halfH, time, delta);
      return;
    }
    this._glow.hide();
    this._give('glow');
  }

  private _dropHand(): void {
    this._hand.hide();
    this._give('hand');
  }

  private _showClick(time: number, delta: number, free: boolean): void {
    const desktop = !LOW_POWER && !this._ctx.input.isTouchAim();
    if (free && desktop && clickHintShowing(time, this._firstBackAt, this._pressed)) {
      this._click.show(time, delta);
    } else {
      this._click.hide();
    }
  }

  /** Holds a calm slot of `kind` (false when none is free). */
  private _grant(kind: AttentionKind): boolean {
    if (this._held.has(kind)) return true;
    if (!this._ctx.ports.calm.request(kind)) return false;
    this._held.add(kind);
    return true;
  }

  private _give(kind: AttentionKind): void {
    if (this._held.delete(kind)) this._ctx.ports.calm.release(kind);
  }
}
