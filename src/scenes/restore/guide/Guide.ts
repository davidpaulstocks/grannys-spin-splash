/**
 * guide/: one glow, one hand (lane 6). The next faded thing glows; after `HINT_AFTER_MS` with no
 * soak gained anywhere the painted glove mimes three scrubs over it; on desktop a mouse picture
 * with a lit button invites the first click; after `NUDGE_AFTER_MS` of stillness the bandleader
 * sniffles once. Nothing else teaches, and nothing here completes or starts anything (law 3).
 */

import { LOW_POWER } from '../../../config';
import { HINT_AFTER_MS, NUDGE_AFTER_MS } from '../restore.data';
import type { AttentionKind, GuidePort, Point, RestoreContext } from '../restore.types';
import { ClickHint } from './ClickHint';
import { LEADER_GLOW_GROW } from './guide.data';
import { clickHintShowing, glowTarget } from './guideRules';
import { HintHand } from './HintHand';
import { NextGlow } from './NextGlow';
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
  private readonly _held = new Set<AttentionKind>();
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
    this._still.reset(this._ctx.scene.time.now);
    this._ctx.bus.on('land', this._onLand);
    this._ctx.bus.on('back', this._onBack);
    this._ctx.input.on('press', this._onPress);
  }

  update(time: number, delta: number): void {
    const { ports, run } = this._ctx;
    if (ports.opening.running) {
      this._wasOpening = true;
      this._still.reset(time);
    } else if (this._wasOpening) {
      this._wasOpening = false;
      this._still.reset(time);
    }
    const mark = run.leaving || ports.opening.running ? null : this._mark();
    this._showGlow(mark, time, delta);
    const reading = this._still.read(time, run.lastSoakAt);
    const handOn = mark !== null && reading.hand && this._glow.visible && this._grant('hand');
    if (handOn && mark) this._hand.show(mark.x, mark.y, Math.min(mark.halfW, mark.halfH), delta);
    else this._dropHand();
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
