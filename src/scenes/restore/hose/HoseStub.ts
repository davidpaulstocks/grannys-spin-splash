/**
 * Lane 0's stub for hose/: no water is drawn. While the pointer is over the game (or a finger is
 * down) it lands one frame's worth of water at the aim every frame, and a press is a splash; the
 * barrel rig turns to the aim and kicks on a press. Lane 2 replaces it with the real stream.
 */

import { view } from '../../../utils/view';
import { SPLASH_SOAK_S } from '../restore.data';
import type { GunDef } from '../../../entities/gun/gun.types';
import type { HosePort, Point, RestoreContext } from '../restore.types';

const MS_PER_S = 1000;

export class HoseStub implements HosePort {
  private _aim: Point = { x: 0, y: 0 };
  private _flowing = false;
  private readonly _onBlast = (): void => this._splash();

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  get aim(): Point {
    return this._aim;
  }

  get flowing(): boolean {
    return this._flowing;
  }

  start(): void {
    this._ctx.input.on('blast', this._onBlast);
  }

  update(_time: number, delta: number): void {
    const { input, rigSlot, bus } = this._ctx;
    // Before any input the rig points up the middle of the screen.
    this._aim = input.hasAimed() ? input.getPointer() : { x: view.centreX, y: view.centreY };
    // Desktop: the pointer over the game is enough; a finger only while it is down.
    this._flowing = input.hasAimed() && (!input.isTouchAim() || input.isFireHeld());
    rigSlot.rig?.update(this._aim.x, this._aim.y);
    if (this._flowing && !this._inRig(this._aim)) {
      bus.emit('land', { ...this._aim, seconds: delta / MS_PER_S, splash: false });
    }
  }

  destroy(): void {
    this._ctx.input.off('blast', this._onBlast);
  }

  setBlaster(_gun: GunDef): void {
    // Nothing in the stub.
  }

  private _splash(): void {
    const { rigSlot, bus } = this._ctx;
    rigSlot.rig?.kick();
    if (this._inRig(this._aim)) return;
    bus.emit('splash', this._aim);
    bus.emit('land', { ...this._aim, seconds: SPLASH_SOAK_S, splash: true });
  }

  /** Water never lands inside the rig's floor circle. */
  private _inRig(p: Point): boolean {
    const floor = this._ctx.rigSlot.rig?.floor();
    return floor !== undefined && Math.hypot(p.x - floor.x, p.y - floor.y) < floor.r;
  }
}
