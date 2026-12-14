/**
 * The aim stick (report D1, rebuilt 2026-12-14): a floating thumb-stick that appears under the
 * thumb wherever it lands in the lower left (`ui/FloatingStick.ts`) and moves a visible crosshair.
 * The knob's place sets the crosshair's place (measured from where it was when the touch began),
 * and the crosshair stays where it was left. Touch-only.
 */

import Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { FloatingStick } from '../../../ui/FloatingStick';
import { usesTouchControls } from '../../../ui/touchControls';
import { view } from '../../../utils/view';

/** A full push moves the crosshair this share of the band's size from where the touch began; the share of the push that does nothing. */
const RANGE = 0.9;
/** How fast the crosshair eases to the knob's place, per second. */
const EASE_PER_S = 14;
const BOX_GROW = 1.1;
const DEAD_ZONE = 0.06;
/** The crosshair starts across the middle of the wall. */
const START_Y_SHARE = 0.36;

export interface AimDialDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  /** Where the water leaves the blaster (kept for the callers; the stick no longer needs it). */
  readonly spinners: () => readonly import('../../../entities/spinner/Spinner').Spinner[];
  readonly nozzle: () => { readonly x: number; readonly y: number };
}

export class AimDial {
  private _push: { x: number; y: number } | null = null;
  private _cursor = { x: 0, y: 0 };
  private _started = false;
  private _wasWanted = false;
  private _held = false;
  private _base = { x: 0, y: 0 };

  /** The band the crosshair lives in: the instruments' box, a little grown. */
  private _box(): { left: number; top: number; right: number; bottom: number } {
    const spinners = this._d.spinners();
    if (spinners.length === 0)
      return { left: view.left, top: view.top, right: view.right, bottom: view.bottom };
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    for (const sp of spinners) {
      const pad = sp.def.r * sp.scaleX * BOX_GROW;
      left = Math.min(left, sp.x - pad);
      top = Math.min(top, sp.y - pad);
      right = Math.max(right, sp.x + pad);
      bottom = Math.max(bottom, sp.y + pad);
    }
    return { left, top, right, bottom };
  }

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
    if (s && !this._held) {
      // A new touch: the crosshair stays where it is and the stick measures from there.
      this._held = true;
      this._base = { x: this._cursor.x, y: this._cursor.y };
    }
    if (!s) this._held = false;
    if (s) {
      // The push is a place, not a speed: where the knob is decides where the crosshair goes
      // (owner, 2026-12-14: steering by speed was "delicate"). Letting the knob back to the
      // middle brings the crosshair back to where the touch began.
      const box = this._box();
      const m = Math.hypot(s.x, s.y);
      const k = m > DEAD_ZONE ? 1 : 0;
      const tx = this._base.x + s.x * k * (box.right - box.left) * RANGE;
      const ty = this._base.y + s.y * k * (box.bottom - box.top) * RANGE;
      const ease = 1 - Math.exp(-EASE_PER_S * (delta / 1000));
      this._cursor.x = Math.min(
        box.right,
        Math.max(box.left, this._cursor.x + (tx - this._cursor.x) * ease),
      );
      this._cursor.y = Math.min(
        box.bottom,
        Math.max(box.top, this._cursor.y + (ty - this._cursor.y) * ease),
      );
    }
    this._d.input.setAimOverride(this._cursor);
  }
}
