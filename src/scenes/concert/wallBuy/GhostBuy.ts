/**
 * The ghost seat as a water target: wires the port (water, presses and the aim) to the look of the
 * charge and to the purchase. The buy bar attaches each new ghost, refreshes this a few times a
 * second with whether the seat can be bought, and updates it every frame.
 */

import type Phaser from 'phaser';

import type { GhostSeat } from '../GhostSeat';
import { GhostChargeView } from './GhostChargeView';
import type { GhostPort } from './GhostPort';

export class GhostBuy {
  private _view: GhostChargeView | null = null;
  private _seat: GhostSeat | null = null;
  private _affordable = false;

  /**
   * @param port where the kit's water, presses and aim meet the ghost
   * @param onBuy the ring filled: buy the musician
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _port: GhostPort,
    private readonly _onBuy: () => void,
  ) {
    _port.onFull = _onBuy;
    _port.onSplash = (x, y) => this._view?.splash(x, y);
    _port.onShort = () => this._view?.wobble();
  }

  /** A new ghost seat stands on the wall (the first, or after the window changed). */
  attach(seat: GhostSeat): void {
    this._view?.destroy();
    this._seat = seat;
    this._view = new GhostChargeView(this._scene, seat);
  }

  /** The seat's state a few times a second: on the wall or not, and whether it can be bought now. */
  refresh(open: boolean, affordable: boolean): void {
    const waiting = this._seat?.waiting ?? false;
    this._affordable = open && affordable && !waiting;
    this._port.set(open && !waiting ? (this._seat?.home ?? null) : null, this._affordable);
  }

  /** A tap or click on the ghost: buys at once when the seat can be bought, otherwise it only wobbles. */
  tapped(): void {
    if (this._seat?.waiting) return;
    if (this._affordable) this._onBuy();
    else this._view?.wobble();
  }

  /** One frame. */
  update(deltaMs: number): void {
    this._port.update(deltaMs);
    this._view?.update(this._port.share, this._port.locked);
  }

  /** A purchase went through: the ring starts empty again. */
  reset(): void {
    this._port.reset();
  }

  /** Takes it away. */
  destroy(): void {
    this._view?.destroy();
    this._view = null;
  }
}
