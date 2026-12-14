/**
 * The aim stick (report D1, rebuilt 2026-12-14): a floating thumb-stick that appears under the
 * thumb wherever it lands in the lower left (`ui/FloatingStick.ts`) and moves a visible crosshair.
 * The push sets the crosshair's speed (a gentle push is fine, a full push is quick) and the
 * crosshair stays where it was left. Touch-only.
 */

import Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { FloatingStick } from '../../../ui/FloatingStick';
import { usesTouchControls } from '../../../ui/touchControls';
import { view } from '../../../utils/view';

/** The crosshair's speed at a full push, px a second; and the share of the push that does nothing. */
const MAX_SPEED = 820;
const DEAD_ZONE = 0.06;
/** The crosshair starts across the middle of the wall. */
const START_Y_SHARE = 0.36;

export interface AimDialDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  /** Where the water leaves the blaster (kept for the callers; the stick no longer needs it). */
  readonly nozzle: () => { readonly x: number; readonly y: number };
}

export class AimDial {
  private _push: { x: number; y: number } | null = null;
  private _cursor = { x: 0, y: 0 };
  private _started = false;
  private _wasWanted = false;

  constructor(private readonly _d: AimDialDeps) {
    new FloatingStick({
      scene: _d.scene,
      input: _d.input,
      key: 'aim-stick',
      onPush: (push) => (this._push = push),
      wanted: () => this._wanted(),
    });
    _d.scene.events.on(Phaser.Scenes.Events.UPDATE, this._steer, this);
    _d.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      _d.scene.events.off(Phaser.Scenes.Events.UPDATE, this._steer, this),
    );
  }

  private _wanted(): boolean {
    return usesTouchControls(this._d.scene.sys.game, this._d.input.isTouchAim());
  }

  /** Each frame: the push moves the crosshair, which is handed to the aim. */
  private _steer(_time: number, delta: number): void {
    const wanted = this._wanted();
    this._d.input.touchSteers = wanted;
    if (!wanted) {
      if (this._wasWanted) this._d.input.setAimOverride(null);
      this._wasWanted = false;
      return;
    }
    this._wasWanted = true;
    if (!this._started) {
      this._started = true;
      this._cursor = { x: view.centreX, y: view.top + (view.bottom - view.top) * START_Y_SHARE };
    }
    const s = this._push;
    if (s) {
      const m = Math.hypot(s.x, s.y);
      if (m > DEAD_ZONE) {
        const eased = (m - DEAD_ZONE) / (1 - DEAD_ZONE);
        const speed = (MAX_SPEED * Math.pow(eased, 1.3) * delta) / 1000;
        this._cursor.x = Math.min(
          view.right,
          Math.max(view.left, this._cursor.x + (s.x / m) * speed),
        );
        this._cursor.y = Math.min(
          view.bottom,
          Math.max(view.top, this._cursor.y + (s.y / m) * speed),
        );
      }
    }
    this._d.input.setAimOverride(this._cursor);
  }
}
