/**
 * Idle is the show: the player stops, and the world gets bored and comes to the crosshair. The
 * nearest creature stares, three tiptoe over and prod it, then every roaming creature drifts in and
 * piles up, and one shot (the player's own, "by accident") flings the pile in a chain. Any input and
 * they scatter. The rungs and their clock are in `idleRules.ts`; this class only acts them out.
 */

import { lureGuests } from './lureGuests';
import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { automaticShot } from '../carnivalPlay';
import { lessonPackOut } from '../charge/packGuard';
import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { Combo } from '../carnivalRules';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import {
  AFTER_SHOT_DRIFT_PX_S,
  CASCADE_GAP_MS,
  IDLE_AUTO_SHOT,
  CHAIN_WATCH_MS,
  LURE_MIN_PILE,
  LURE_PAY_HOLD_MS,
  LURE_PAY_SCALE,
  LURE_SPACING_HIT_SHARE,
  LURE_STRENGTH,
  NOTICE_HOP,
  PROD_NEAR_SHARE,
  SCATTER_PX_S,
  STILL_PX,
  TIPTOE_COUNT,
  TIPTOE_SPACING_PX,
  TIPTOE_STRENGTH,
} from './idle.data';
import { idleRung } from '../../../systems/funnelBreakthrough';
import { IdleMachine, type IdleRung } from './idleRules';

export interface IdleHost {
  readonly scene: Phaser.Scene;
  readonly fire: CarnivalFire;
  readonly hits: CarnivalHits;
  readonly combo: Combo;
  field(): TargetField;
  fx(): CarnivalFx;
  /** The run is in play (not the results beat, not a cutscene). */
  active(): boolean;
  /** A boss is out and weak: nothing idle may start. */
  bossWeak(): boolean;
  /** The wall clock, ms. */
  now(): number;
}

export class IdleShow {
  readonly machine = new IdleMachine();
  /** The longest chain seen in the window after the lure's shot (a read-out for tests and the debug hook). */
  lastLureChain = 0;
  private _input = false;
  private _rx = 0;
  private _ry = 0;
  private _actors: CarnivalTarget[] = [];
  private _slots = new Map<number, number>();
  private _spacing = TIPTOE_SPACING_PX;
  private _strength = 0;
  private _prodded = false;
  private _payResetAt = 0;
  private _watchUntil = 0;
  private _lured = false;
  private _cascade: { t: CarnivalTarget; at: number; dx: number; dy: number }[] = [];
  private readonly _onMove = (p: Phaser.Input.Pointer): void => {
    if (Math.hypot(p.worldX - this._rx, p.worldY - this._ry) > STILL_PX) {
      this._input = true;
      this._rx = p.worldX;
      this._ry = p.worldY;
    }
  };
  private readonly _onPress = (): void => {
    this._input = true;
  };

  constructor(private readonly _h: IdleHost) {
    this._rx = _h.fire.aimX;
    this._ry = _h.fire.aimY;
    const input = _h.scene.input;
    input.on('pointermove', this._onMove);
    input.on('pointerdown', this._onPress);
    input.keyboard?.on('keydown', this._onPress);
  }

  /** Forgets the stillness (a new round). */
  reset(): void {
    this._cancel(false);
    this.machine.stillMs = 0;
    this.machine.rung = 'none';
    this._input = false;
  }

  /** One frame. `dtMs` is real time. */
  update(dtMs: number): void {
    const h = this._h;
    const now = h.now();
    const out = this.machine.step({
      dtMs,
      input: this._input,
      suppressed: !h.active() || h.bossWeak() || lessonPackOut(),
    });
    this._input = false;
    if (out.cancelled !== null) this._cancel(out.cancelled !== 'fire');
    for (const r of out.entered) this._enter(r, now);
    if (
      this._actors.length > 0 &&
      (out.rung === 'notice' || out.rung === 'tiptoe' || out.rung === 'lure')
    ) {
      this._hold();
    }
    this._housekeep(now);
  }

  destroy(): void {
    const input = this._h.scene.input;
    input.off('pointermove', this._onMove);
    input.off('pointerdown', this._onPress);
    input.keyboard?.off('keydown', this._onPress);
    this._h.hits.payScale = 1;
  }

  private _point(): { x: number; y: number } {
    return { x: this._h.fire.aimX, y: this._h.fire.aimY };
  }

  private _nearest(n: number): CarnivalTarget[] {
    const p = this._point();
    return this._h
      .field()
      .lurable()
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, n);
  }

  private _pick(
    actors: CarnivalTarget[],
    startSlot: number,
    spacing: number,
    strength: number,
  ): void {
    this._actors = actors;
    this._slots = new Map(actors.map((t, i) => [t.id, startSlot + i]));
    this._spacing = spacing;
    this._strength = strength;
  }

  private _enter(r: IdleRung, now: number): void {
    const h = this._h;
    if (r === 'notice') {
      this._pick(this._nearest(1), 0, TIPTOE_SPACING_PX, 0);
      this._prodded = false;
      for (const t of this._actors) t.hitReact(NOTICE_HOP.dx, NOTICE_HOP.dy, false);
    } else if (r === 'tiptoe') {
      idleRung(3);
      this._pick(this._nearest(TIPTOE_COUNT), 1, TIPTOE_SPACING_PX, TIPTOE_STRENGTH);
    } else if (r === 'lure') {
      idleRung(5);
      this._lured = true;
      if (!h.fire.moved) {
        const b = h.field().bounds;
        h.fire.aimX = (b.left + b.right) / 2;
        h.fire.aimY = b.top + (b.bottom - b.top) * 0.4;
        h.fire.moved = true;
      }
      this._topUp();
      const crowd = this._nearest(1000);
      const r = crowd.reduce((a, t) => a + t.hitRadius, 0) / Math.max(1, crowd.length);
      this._pick(crowd, 0, r * LURE_SPACING_HIT_SHARE, LURE_STRENGTH);
      const p = this._point();
      h.fx().ring(p.x, p.y, 1.4, COLOUR.sunnyGold);
    } else if (r === 'fire') {
      this._shoot(now);
    }
  }

  /** The pile is where the crosshair is: one shot, then the survivors shuffle off. */
  private _shoot(now: number): void {
    const h = this._h;
    const p = this._point();
    if (IDLE_AUTO_SHOT) h.hits.payScale = LURE_PAY_SCALE;
    this._payResetAt = now + LURE_PAY_HOLD_MS;
    this._watchUntil = now + CHAIN_WATCH_MS;
    this.lastLureChain = 0;
    h.fx().ring(p.x, p.y, 2, COLOUR.sunnyGold);
    if (IDLE_AUTO_SHOT) automaticShot(() => h.fire.fireNow(now));
    this._cascade = (IDLE_AUTO_SHOT ? this._actors : []).map((t, i) => {
      const d = Math.hypot(t.x - p.x, t.y - p.y) || 1;
      return {
        t,
        at: now + (i + 1) * CASCADE_GAP_MS,
        dx: (t.x - p.x) / d,
        dy: i === 0 ? -1 : (t.y - p.y) / d,
      };
    });
    this._release(AFTER_SHOT_DRIFT_PX_S, p.x);
  }

  /** Sets every live actor off sideways from x at `speed` px/s and forgets them. */
  private _release(speed: number, fromX: number): void {
    for (const t of this._actors) {
      if (!t.alive || t.state !== 'live') continue;
      t.m.leaving = true;
      t.m.dir = t.x >= fromX ? 1 : -1;
      t.m.vx = t.m.dir * speed;
      t.m.vy = 0;
    }
    this._actors = [];
    this._slots = new Map();
  }

  private _cancel(scatter: boolean): void {
    if (scatter && this._actors.length > 0) this._release(SCATTER_PX_S, this._h.fire.aimX);
    this._actors = [];
    this._slots = new Map();
    this._lured = false;
  }

  private _hold(): void {
    const p = this._point();
    const f = this._h.field();
    f.attractTo(p.x, p.y, this._strength, this._slots, this._spacing);
    if (this.machine.rung === 'tiptoe' && !this._prodded) this._prod(p);
  }

  /** The first tiptoer to arrive nudges the crosshair. */
  private _prod(p: { x: number; y: number }): void {
    const near = this._actors.find(
      (t) => t.alive && Math.hypot(t.x - p.x, t.y - p.y) < this._spacing * PROD_NEAR_SHARE,
    );
    if (!near) return;
    this._prodded = true;
    near.hitReact(p.x - near.x, p.y - near.y, false);
  }

  /** The pile goes off in turn: each creature still standing takes a hit as if knocked. */
  private _runCascade(now: number): void {
    while (this._cascade.length > 0 && (this._cascade[0] as { at: number }).at <= now) {
      const c = this._cascade.shift() as { t: CarnivalTarget; dx: number; dy: number };
      if (!c.t.alive || c.t.state !== 'live') continue;
      this._h.hits.hitTarget(c.t, 0.5 * c.t.hitRadius, c.t.x, c.t.y, c.dx, c.dy, false);
    }
  }

  /** Brings guests in from the edges until the pile is worth a shot. */
  private _topUp(): void {
    const f = this._h.field();
    for (
      let n = f.lurable().length, i = 0;
      n < pick(LURE_MIN_PILE, CALM_WAVES.idle.pile);
      n++, i++
    ) {
      const guests = lureGuests();
      const id = guests[i % guests.length] as string;
      f.spawn(id, { speedScale: 1, hpScale: 1 });
    }
  }

  private _housekeep(now: number): void {
    const h = this._h;
    this._runCascade(now);
    if (h.hits.payScale !== 1 && now >= this._payResetAt) h.hits.payScale = 1;
    if (this._watchUntil > now) this.lastLureChain = Math.max(this.lastLureChain, h.combo.chain);
  }

  get lured(): boolean {
    return this._lured;
  }
}
