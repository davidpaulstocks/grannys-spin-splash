/**
 * Where water, presses and the aim meet a guest star: the Concert's kit owns one port, the guest
 * director sets its target while a guest waits to be booked. A shot that reaches the guest is spent
 * on it and counts as a little water; a press counts as a tap.
 */

import type { VisitorAimPoint } from '../../../entities/visitor/Visitor';
import type { WaterParticle } from '../../../entities/waterParticle/WaterParticle';
import {
  GUEST_AIM_RADIUS,
  GUEST_AIM_REACH,
  GUEST_HIT_RADIUS,
  GUEST_PARTICLE_WATER_MS,
} from './guest.data';

/** Where the guest stands; null when none is out. */
export interface GuestTarget {
  readonly x: number;
  readonly y: number;
}

export class GuestPort {
  private _target: GuestTarget | null = null;
  /** Called with ms of water when a shot lands, and on each press that lands. */
  public onWater: (ms: number) => void = () => undefined;
  public onTap: () => void = () => undefined;

  /** Sets (or clears, with null) where the guest is; only a booked-or-waiting guest should be set. */
  public set target(target: GuestTarget | null) {
    this._target = target;
  }

  /** The aim point the fire control locks onto (within 110 px, like a treat). */
  public get aimPoints(): readonly VisitorAimPoint[] {
    const t = this._target;
    return t ? [{ x: t.x, y: t.y, aimRadius: GUEST_AIM_RADIUS, reach: GUEST_AIM_REACH }] : [];
  }

  /** True (and the shot is spent) when the shot reached the guest. */
  public tryBlock(particle: WaterParticle): boolean {
    const t = this._target;
    if (!t || Math.hypot(particle.x - t.x, particle.y - t.y) > GUEST_HIT_RADIUS) return false;
    particle.blockAndRecycle();
    this.onWater(GUEST_PARTICLE_WATER_MS);
    return true;
  }

  /** True when a press at `at` landed on the guest. */
  public tapAt(at: { readonly x: number; readonly y: number }): boolean {
    const t = this._target;
    if (!t || Math.hypot(at.x - t.x, at.y - t.y) > GUEST_AIM_REACH) return false;
    this.onTap();
    return true;
  }
}
