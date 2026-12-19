/**
 * Where water, presses and the aim meet the ghost seat, like the guest star's port: the buy bar
 * sets its target while the seat is on the wall. Short of coins the ghost is only a thing that
 * reacts (water and presses make it wobble, nothing is spent and nothing snaps). With the coins in
 * hand it takes the aim like a treat, a shot that lands on it is spent on it and a press counts, and
 * enough of either fills its ring and buys the musician.
 */

import type { VisitorAimPoint } from '../../../entities/visitor/Visitor';
import type { WaterParticle } from '../../../entities/waterParticle/WaterParticle';
import {
  addWater,
  aimIsNear,
  chargeShare,
  EMPTY_CHARGE,
  isCharged,
  shotLands,
  stepCharge,
  type GhostCharge,
  type GhostTarget,
} from './ghostCharge';
import { GHOST_BUY_MS, GHOST_PARTICLE_MS, GHOST_REACH_PAD, GHOST_TAP_MS } from './ghostCharge.data';

/** How much water buys the target, and what one landed shot and one press count for. */
export interface PortCharge {
  readonly buyMs: number;
  readonly particleMs: number;
  readonly tapMs: number;
}

/** The ghost seat's own amounts. */
export const GHOST_PORT_CHARGE: PortCharge = {
  buyMs: GHOST_BUY_MS,
  particleMs: GHOST_PARTICLE_MS,
  tapMs: GHOST_TAP_MS,
};

export class GhostPort {
  /** Where the player's hand is (the crosshair); set once the fire control exists. */
  public hand: () => { x: number; y: number } | null = () => null;
  /** Water landed at a point (for the droplets); the ring filled; the ghost was touched while the seat cannot be bought. */
  public onSplash: (x: number, y: number) => void = () => undefined;
  public onFull: () => void = () => undefined;
  public onShort: () => void = () => undefined;
  /** Where a visitor stands now, or null: the empty target steps one radius aside from it (keepOut.ts). */
  public visitorAt: () => { x: number; y: number; radius: number } | null = () => null;
  /** While the ghost drifts for a catch, one landed shot or press is enough (a catch, not a charge). */
  public catching = false;
  /** Where the aim looks ahead of a drifting ghost, as an offset from where it is. */
  public lead: { x: number; y: number } = { x: 0, y: 0 };
  private _target: GhostTarget | null = null;
  private _affordable = false;
  private _charge: GhostCharge = EMPTY_CHARGE;

  /** @param _amounts how much water buys this target (the blaster crate takes a little more than the ghost seat) */
  constructor(private readonly _amounts: PortCharge = GHOST_PORT_CHARGE) {}

  /** Sets where the ghost stands (null when it is not on the wall) and whether the seat can be bought right now. */
  public set(target: GhostTarget | null, affordable: boolean): void {
    this._target = target;
    this._affordable = affordable && target !== null;
    if (!this._affordable) this._charge = EMPTY_CHARGE;
  }

  /** Where the ghost stands now (null when it is not on the wall), affordable or not. */
  public get spot(): GhostTarget | null {
    return this._target;
  }

  /** How full the ring is, 0 to 1. */
  public get share(): number {
    return chargeShare(this._charge, this._amounts.buyMs);
  }

  /** True while the seat can be bought and the aim is on it. */
  public get locked(): boolean {
    const hand = this.hand();
    return (
      this._affordable && this._target !== null && hand !== null && aimIsNear(hand, this._target)
    );
  }

  /** Empties the ring (after a purchase). */
  public reset(): void {
    this._charge = EMPTY_CHARGE;
    this.catching = false;
  }

  /** Where a landed shot or press hit, for the catch's bullseye (the last one). */
  public lastHit: { x: number; y: number } | null = null;

  /** The aim point the fire control locks onto: only while the seat can be bought. */
  public get aimPoints(): readonly VisitorAimPoint[] {
    const t = this._target;
    if (!t || !this._affordable) return [];
    return [
      {
        x: t.x + this.lead.x,
        y: t.y + this.lead.y,
        aimRadius: t.radius,
        reach: t.radius + GHOST_REACH_PAD,
      },
    ];
  }

  /** One frame: the ring drains when the water stops, and fills the purchase when it is full. */
  public update(dtMs: number): void {
    this._charge = stepCharge(this._charge, dtMs);
    if (!this._affordable || !isCharged(this._charge, this._amounts.buyMs)) return;
    this._charge = EMPTY_CHARGE;
    this.onFull();
  }

  /** True (and the shot is spent) when a shot landed on a seat that can be bought; short of coins it only makes the ghost wobble. */
  public tryBlock(particle: WaterParticle): boolean {
    const t = this._target;
    if (!t || !shotLands(particle, t) || !this._handOn(t)) return false;
    if (!this._affordable) {
      this.onShort();
      return false;
    }
    particle.blockAndRecycle();
    this.lastHit = { x: particle.x, y: particle.y };
    this._charge = addWater(this._charge, this._ms(this._amounts.particleMs), this._amounts.buyMs);
    this.onSplash(particle.x, particle.y);
    return true;
  }

  /** True when a press at `at` was spent on a seat that can be bought. */
  public tapAt(at: { readonly x: number; readonly y: number }): boolean {
    const t = this._target;
    if (!t || !aimIsNear(at, t)) return false;
    if (!this._affordable) {
      this.onShort();
      return false;
    }
    this.lastHit = { x: at.x, y: at.y };
    this._charge = addWater(this._charge, this._ms(this._amounts.tapMs), this._amounts.buyMs);
    this.onSplash(at.x, at.y);
    return true;
  }

  private _ms(ms: number): number {
    return this.catching ? this._amounts.buyMs : ms;
  }

  private _handOn(t: GhostTarget): boolean {
    const hand = this.hand();
    return hand !== null && aimIsNear(hand, t);
  }
}
