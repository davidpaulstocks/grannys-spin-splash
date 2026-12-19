/**
 * Where water, presses and the aim meet the musicians thrown across the wall, like the guest star's
 * port: the director sets what is in flight, a shot that reaches one is spent on it and a press near
 * one counts. A finger gets larger hit radii; the aim looks a moment ahead of a fast mover.
 */

import type { VisitorAimPoint } from '../../../../entities/visitor/Visitor';
import { leadGain } from '../../../../entities/waterParticle/leadAim';
import type { WaterParticle } from '../../../../entities/waterParticle/WaterParticle';
import { AIM_LOOKAHEAD_S, FINGER_HIT_SCALE, PRESS_PAD_PX } from './flyer.data';

/** What the port needs to know of a thrown musician. */
export interface FlyerTarget {
  readonly x: number;
  readonly y: number;
  readonly hitRadius: number;
  /** Where it will be `seconds` from now. */
  readonly lead: (seconds: number) => { readonly x: number; readonly y: number };
}

export class FlyerPort {
  private _targets: readonly FlyerTarget[] = [];
  /** A finger is playing (larger hit radii). */
  public finger: () => boolean = () => false;
  /** One was hit by water or a press. */
  public onHit: (target: FlyerTarget) => void = () => undefined;

  /** Sets what is in flight. */
  public set(targets: readonly FlyerTarget[]): void {
    this._targets = targets;
  }

  /** What is in flight now (read-only), for the hint that points at the pop-up to hit. */
  public get targets(): readonly FlyerTarget[] {
    return this._targets;
  }

  private _reach(t: FlyerTarget): number {
    return t.hitRadius * (this.finger() ? FINGER_HIT_SCALE : 1);
  }

  /** The aim points the fire control may lock onto: a moment ahead, so the water leads a fast one. */
  public get aimPoints(): readonly VisitorAimPoint[] {
    return this._targets.map((t) => {
      const ahead = t.lead(AIM_LOOKAHEAD_S * leadGain());
      return {
        x: ahead.x,
        y: ahead.y,
        aimRadius: this._reach(t),
        reach: this._reach(t) + PRESS_PAD_PX * 2,
      };
    });
  }

  /** True (and the shot is spent) when the shot reached a thrown musician. */
  public tryBlock(particle: WaterParticle): boolean {
    for (const t of this._targets) {
      if (Math.hypot(particle.x - t.x, particle.y - t.y) > this._reach(t)) continue;
      particle.blockAndRecycle();
      this.onHit(t);
      return true;
    }
    return false;
  }

  /** True when a press at `at` landed on one. */
  public tapAt(at: { readonly x: number; readonly y: number }): boolean {
    for (const t of this._targets) {
      if (Math.hypot(at.x - t.x, at.y - t.y) > this._reach(t) + PRESS_PAD_PX) continue;
      this.onHit(t);
      return true;
    }
    return false;
  }
}
