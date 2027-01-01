/**
 * The first bosses' pace on a fight (`bossPace.data.ts`): held by `BossDamage`, which tells it each landed
 * hit and each frame, and asks it how much a hit counts, how big the weak point is and how fast he moves.
 * The window's gold ring is one baked image of the scene's effects.
 */

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalTarget } from '../CarnivalTarget';
import { activeDuel } from '../duel/duelSeam';
import { openOr } from '../duel/window/openNow';
import { WINDOW } from '../duel/window/window.data';
import { expressBoss, type ExpressHits } from '../gardenlen/express';
import { BossStand } from './BossStand';
import { HitWindow, hasWindow, paceHpScale, paceWeakScale } from './bossPaceRules';

export class BossPace {
  private readonly _window: HitWindow;
  private readonly _hp: number;
  private readonly _weak: number;
  private _ms = 0;
  /** His stands against a player who is too fast for him. */
  readonly stand: BossStand;
  /** The 40-second Garden's villain: three hits and nothing thrown (null everywhere else). */
  readonly express: ExpressHits | null;

  constructor(
    world: number,
    private readonly _fx: CarnivalFx,
    private readonly _t: CarnivalTarget,
    placeId: string,
  ) {
    this.express = expressBoss(placeId);
    this.stand = new BossStand(world, placeId, _fx, _t);
    this._window = new HitWindow(hasWindow(world));
    this._hp = paceHpScale(world);
    this._weak = paceWeakScale(world);
  }

  /** A hit of `damage` landed `ageMs` into the fight: what it does with the pace. */
  hit(damage: number, ageMs: number): number {
    if (!(damage > 0)) return damage;
    this._window.hit(ageMs);
    return (damage / this._hp) * this._window.damageMul(ageMs);
  }

  /** His health after a hit of `damage` while he had `hp` of `maxHp`. */
  fall(hp: number, damage: number, maxHp: number): number {
    if (!this.express) return this.stand.take(hp, damage, maxHp);
    return Math.max(0, hp - this.express.take(this._ms, maxHp));
  }

  /** One frame, `ageMs` into the fight. */
  step(ageMs: number, fighting: boolean): void {
    this.stand.update(Math.max(0, ageMs - this._ms) / 1000, ageMs);
    this._ms = ageMs;
    // A duel has an open window of its own, and no stands (nothing in it asks one for).
    if (activeDuel()) return;
    if (this._window.step(ageMs, fighting))
      this._fx.ring(this._t.x, this._t.y, 3, COLOUR.sunnyGold);
  }

  /** His moves' speed now (nearly still in a window). */
  get moveScale(): number {
    if (activeDuel()) return openOr(false) ? WINDOW.moveScale : 1;
    return this._window.moveScale(this._ms) * this.stand.moveScale;
  }

  destroy(): void {
    this.stand.destroy();
  }

  /** The weak point `w` as the pace draws and counts it. */
  weak(w: { x: number; y: number; r: number }): { x: number; y: number; r: number } {
    const k = this._weak * this._window.weakMul(this._ms);
    return k === 1 ? w : { x: w.x, y: w.y, r: w.r * k };
  }
}
