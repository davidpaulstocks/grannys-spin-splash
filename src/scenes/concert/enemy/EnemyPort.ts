/**
 * Where water, presses and the aim meet the wall enemy: the Concert's kit owns one port, the enemy
 * sets its target while it is on the wall. The aim takes it like a visitor (so a finger or a mouse
 * can reach it under the instruments), a shot that reaches it is spent on it and counts as a
 * little water, and a press on it chips it.
 */

import type { VisitorAimPoint } from '../../../entities/visitor/Visitor';
import type { WaterParticle } from '../../../entities/waterParticle/WaterParticle';
import {
  ENEMY_AIM_REACH_PX,
  ENEMY_HIT_SHARE,
  ENEMY_PARTICLE_WATER_MS,
  ENEMY_TAP_WATER_MS,
} from './enemy.data';

/** Where the enemy is and how far it reaches. */
export interface EnemyTarget {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export class EnemyPort {
  private _target: EnemyTarget | null = null;
  /** Called with ms of water when a shot lands or a press hits. */
  public onWater: (ms: number) => void = () => undefined;

  /** Sets (or clears, with null) where the enemy is. */
  public set target(target: EnemyTarget | null) {
    this._target = target;
  }

  /** Where the enemy stands now (null: none), for things that must not sit on top of it. */
  public get at(): EnemyTarget | null {
    return this._target;
  }

  /** True while an enemy is on the wall and can be hit. */
  public get active(): boolean {
    return this._target !== null;
  }

  /** The aim point the fire control locks onto. */
  public get aimPoints(): readonly VisitorAimPoint[] {
    const t = this._target;
    return t ? [{ x: t.x, y: t.y, aimRadius: t.radius, reach: t.radius + ENEMY_AIM_REACH_PX }] : [];
  }

  /** True (and the shot is spent) when the shot reached the enemy. */
  public tryBlock(particle: WaterParticle): boolean {
    const t = this._target;
    if (!t || Math.hypot(particle.x - t.x, particle.y - t.y) > t.radius * ENEMY_HIT_SHARE) {
      return false;
    }
    particle.blockAndRecycle();
    this.onWater(ENEMY_PARTICLE_WATER_MS);
    return true;
  }

  /** True when a press at `at` landed on the enemy. */
  public tapAt(at: { readonly x: number; readonly y: number }): boolean {
    const t = this._target;
    if (!t || Math.hypot(at.x - t.x, at.y - t.y) > t.radius + ENEMY_AIM_REACH_PX) return false;
    this.onWater(ENEMY_TAP_WATER_MS);
    return true;
  }
}
