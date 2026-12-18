/**
 * One wall enemy (a dirt splat or granny's bloomers): it covers some instruments by identity,
 * silencing them while it stays, takes water until it is cleared, and then springs them back to
 * full speed, pays a treat-sized bonus and goes (washed or knocked off). Left alone it dries and
 * goes by itself, costing nothing but the lost income. Its picture is an `EnemyLook`.
 */

import type { Spinner } from '../../../entities/spinner/Spinner';
import type { ShowPay } from '../../show/ShowPay';
import { ENEMY_BONUS_THROWERS, type EnemyKind } from './enemy.data';
import { clearedShare, coverOf, enemyBonus, hasDried, isLeaving, isNagging } from './enemyRules';
import type { EnemyLook } from './EnemyLook';

export type EnemyPhase = 'live' | 'leaving' | 'gone';

export class WallEnemy {
  private _phase: EnemyPhase = 'live';
  private _ageMs = 0;
  private _waterMs = 0;
  private _x = 0;
  private _y = 0;
  private _radius = 0;

  constructor(
    readonly kind: EnemyKind,
    private readonly _covered: readonly Spinner[],
    private readonly _look: EnemyLook,
    private readonly _pay: ShowPay,
    /** Told once when it is cleared by water, and once when it has gone for any reason. */
    private readonly _on: { cleared: () => void; gone: () => void },
  ) {
    this._measure();
    this._look.place(this._x, this._y, this._radius);
    for (const s of _covered) {
      s.silenced = true;
      s.pulse(1);
    }
    this._look.arrive();
  }

  get phase(): EnemyPhase {
    return this._phase;
  }

  /** Where it is and how far it reaches, for the port. */
  get target(): { readonly x: number; readonly y: number; readonly radius: number } {
    return { x: this._x, y: this._y, radius: this._radius };
  }

  /** How far cleared, 0 to 1. */
  get progress(): number {
    return clearedShare(this.kind, this._waterMs);
  }

  /** The instruments under it, for the dev tools. */
  get coveredCount(): number {
    return this._covered.length;
  }

  /** `ms` of water landed on it. */
  addWater(ms: number): void {
    if (this._phase !== 'live') return;
    this._waterMs += ms;
    if (this.progress < 1) return;
    this._clear();
  }

  /** One frame. */
  update(deltaMs: number): void {
    if (this._phase === 'gone') return;
    this._measure();
    if (this._phase === 'live') {
      this._ageMs += deltaMs;
      if (hasDried(this.kind, this._ageMs)) this._leave('dried');
    }
    this._look.place(this._x, this._y, this._radius);
    this._look.tick(
      this.progress,
      this._ageMs,
      isNagging(this._ageMs, this._waterMs),
      isLeaving(this.kind, this._ageMs),
      deltaMs,
    );
  }

  /** Removes it at once (the scene is closing). */
  destroy(): void {
    this._release();
    this._phase = 'gone';
    this._look.destroy();
  }

  private _measure(): void {
    const live = this._covered.filter((s) => s.active);
    const c = coverOf(live.map((s) => ({ x: s.x, y: s.y, r: s.def.r * s.scaleX })));
    this._x = c.x;
    this._y = c.y;
    this._radius = c.radius;
  }

  /** The covered instruments are free again. */
  private _release(): void {
    for (const s of this._covered) s.silenced = false;
  }

  private _clear(): void {
    this._release();
    for (const s of this._covered) {
      s.maxOut();
      s.pulse(1);
    }
    const from = this._covered.slice(0, ENEMY_BONUS_THROWERS);
    this._pay.payBurst(from, enemyBonus(this._pay.fullTick()));
    this._on.cleared();
    this._leave(this.kind === 'splat' ? 'washed' : 'knocked', false);
  }

  private _leave(how: 'washed' | 'knocked' | 'dried', release = true): void {
    if (this._phase !== 'live') return;
    this._phase = 'leaving';
    if (release) this._release();
    this._look.leave(how, () => {
      this._phase = 'gone';
      this._look.destroy();
      this._on.gone();
    });
  }
}
