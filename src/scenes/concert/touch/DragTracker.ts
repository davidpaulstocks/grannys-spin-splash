/** Watches real touches in the gun's zone: how many drags of at least TUT_DRAG_PX, whether the gun was pressed, and the thumb's smoothed velocity (px per ms). */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Pt } from './touchRules';
import { TUT_DRAG_PX, TUT_SPEED_SMOOTH_MS, TUT_ZONE_SHARE } from './tutorial.data';

export class DragTracker {
  /** Drags that went at least TUT_DRAG_PX from where the thumb went down. */
  dragsDone = 0;
  /** A thumb has gone down on the gun's zone. */
  pressed = false;
  /** The thumb's velocity, px per ms (decays when still). */
  vel: Pt = { x: 0, y: 0 };
  /** The scene clock when a touch last began or ended (null: never). */
  lastAt: number | null = null;
  private _id = -1;
  private _prev: Pt = { x: 0, y: 0 };
  private _prevAt = 0;
  private _down: Pt = { x: 0, y: 0 };
  private _max = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _onDown: () => void,
  ) {
    _scene.input.on(Phaser.Input.Events.POINTER_DOWN, this._pointerDown, this);
    _scene.input.on(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    _scene.input.on(Phaser.Input.Events.POINTER_UP, this._up, this);
    _scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
  }

  /** A finger is down on the gun now. */
  get touching(): boolean {
    return this._id >= 0;
  }

  /** The velocity settles to nothing when the thumb is still. */
  decay(delta: number): void {
    const k = Math.exp(-delta / TUT_SPEED_SMOOTH_MS);
    this.vel = { x: this.vel.x * k, y: this.vel.y * k };
  }

  private _pointerDown(p: Phaser.Input.Pointer): void {
    const zoneTop = view.bottom - (view.bottom - view.top) * TUT_ZONE_SHARE;
    if (!p.wasTouch || this._id >= 0 || p.worldY < zoneTop) return;
    const now = this._scene.time.now;
    this._id = p.id;
    this._prev = { x: p.worldX, y: p.worldY };
    this._down = { ...this._prev };
    this._prevAt = now;
    this._max = 0;
    this.pressed = true;
    this.lastAt = now;
    this._onDown();
  }

  private _move(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id) return;
    const now = this._scene.time.now;
    const dt = Math.max(8, now - this._prevAt);
    const k = 1 - Math.exp(-dt / TUT_SPEED_SMOOTH_MS);
    this.vel = {
      x: this.vel.x + ((p.worldX - this._prev.x) / dt - this.vel.x) * k,
      y: this.vel.y + ((p.worldY - this._prev.y) / dt - this.vel.y) * k,
    };
    this._prev = { x: p.worldX, y: p.worldY };
    this._prevAt = now;
    this._max = Math.max(this._max, Math.hypot(p.worldX - this._down.x, p.worldY - this._down.y));
  }

  private _up(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id) return;
    if (this._max >= TUT_DRAG_PX) this.dragsDone += 1;
    this._id = -1;
    this.lastAt = this._scene.time.now;
  }

  destroy(): void {
    const input = this._scene.input;
    input.off(Phaser.Input.Events.POINTER_DOWN, this._pointerDown, this);
    input.off(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    input.off(Phaser.Input.Events.POINTER_UP, this._up, this);
    input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
  }
}
