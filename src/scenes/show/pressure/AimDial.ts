/**
 * The aim dial (report D1): on a touch screen, a round ring with a knob under the left thumb.
 * Dragging it swings the aim around Granny's nozzle at the distance it already had, so the control
 * looks like a control; dragging on the wall still works. Baked, touch-only, and clear of the notch.
 */

import Phaser from 'phaser';

import { MIN_TAP } from '../../../ui/menu/menuFrame';
import { usesTouchControls } from '../../../ui/touchControls';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { fromBottom, keepPlaced, view } from '../../../utils/view';
import type { InputManager } from '../../../systems/InputManager';

const SIZE = 104;
const KNOB = 40;
const DEPTH = 390;
const KEY = { ring: 'aim-dial-ring', knob: 'aim-dial-knob' } as const;
const EDGE = 16;
const LIFT_SIDEWAYS = 104;
const LIFT_UPRIGHT = 116;
/** The stick moves a crosshair: how fast at full deflection (px a second), and the dead zone in the middle. Easing the deflection (squared) makes small nudges fine and a full push quick. */
const MAX_SPEED = 560;
const DEAD_ZONE = 0.15;
/** The crosshair starts here: across the middle of the wall. */
const START_Y_SHARE = 0.36;
const ARROW = 'aim-dial-arrow';

export interface AimDialDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  /** Where the water leaves the blaster. */
  readonly nozzle: () => { readonly x: number; readonly y: number };
}

export class AimDial {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _active = false;
  /** The stick's deflection, -1 to 1 on each axis, while a thumb is on it. */
  private _stick = { x: 0, y: 0 };
  /** The crosshair the stick moves; it stays where it was left. */
  private _cursor = { x: 0, y: 0 };
  private readonly _zone: Phaser.GameObjects.Zone;
  private _x = 0;
  private _y = 0;
  /** Starts true (the pictures are visible when built), so the first `_follow` hides them where touch is not wanted. */
  private _shown = true;

  constructor(private readonly _d: AimDialDeps) {
    const scene = _d.scene;
    bakeGraphics(scene, KEY.ring, SIZE / 2 + 4, (g) => {
      g.fillStyle(COLOUR.ink, 0.25).fillCircle(0, 4, SIZE / 2);
      g.fillStyle(COLOUR.cloud, 0.85).fillCircle(0, 0, SIZE / 2);
      g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, 0, SIZE / 2);
      g.lineStyle(3, COLOUR.waterBlue, 1).strokeCircle(0, 0, SIZE / 2 - 14);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        g.lineStyle(3, COLOUR.softSlate, 1).lineBetween(
          Math.cos(a) * (SIZE / 2 - 12),
          Math.sin(a) * (SIZE / 2 - 12),
          Math.cos(a) * (SIZE / 2 - 4),
          Math.sin(a) * (SIZE / 2 - 4),
        );
      }
    });
    bakeGraphics(scene, ARROW, 16, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillTriangle(-8, -12, -8, 12, 14, 0);
      g.lineStyle(3, COLOUR.ink, 1).strokeTriangle(-8, -12, -8, 12, 14, 0);
    });
    bakeGraphics(scene, KEY.knob, KNOB / 2 + 4, (g) => {
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, KNOB / 2);
      g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, KNOB / 2);
      g.fillStyle(0xffffff, 0.5).fillCircle(-7, -8, 7);
    });
    this._ring = scene.add.image(0, 0, KEY.ring).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._knob = scene.add
      .image(0, 0, KEY.knob)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 1);
    this._arrow = scene.add
      .image(0, 0, ARROW)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 2);
    // A generous touch zone: a thumb need not land on the ring exactly.
    this._zone = scene.add
      .zone(0, 0, Math.max(SIZE * 1.5, MIN_TAP), Math.max(SIZE * 1.5, MIN_TAP))
      .setDepth(DEPTH)
      .setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      _d.input.claimPointer(p.id);
      this._drag(p);
    });
    this._zone.on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this._drag(p));
    const release = (p: Phaser.Input.Pointer): void => {
      _d.input.releasePointer(p.id);
      this._stick = { x: 0, y: 0 };
      this._active = false;
      this._ring.setScale(BAKED_SCALE).clearTint();
    };
    this._zone.on('pointerup', release);
    this._zone.on('pointerout', release);
    keepPlaced(scene, () => this._place());
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._follow, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._follow();
  }

  destroy(): void {
    this._d.scene.events.off(Phaser.Scenes.Events.UPDATE, this._follow, this);
    this._ring.destroy();
    this._knob.destroy();
    this._arrow.destroy();
    this._zone.destroy();
  }

  /** A thumb-stick: the knob follows the finger inside the ring and sets how the crosshair moves; letting go leaves the crosshair where it is. */
  private _drag(p: Phaser.Input.Pointer): void {
    this._active = true;
    this._ring.setScale(BAKED_SCALE * 1.08).setTint(COLOUR.sunnyGold);
    const dx = p.worldX - this._x;
    const dy = p.worldY - this._y;
    const travel = SIZE / 2 - KNOB / 2;
    const len = Math.hypot(dx, dy);
    const deflect = Math.min(1, len / (SIZE * 0.5));
    const a = Math.atan2(dy, dx);
    this._stick =
      deflect < DEAD_ZONE ? { x: 0, y: 0 } : { x: Math.cos(a) * deflect, y: Math.sin(a) * deflect };
    this._knob.setPosition(
      this._x + Math.cos(a) * travel * deflect,
      this._y + Math.sin(a) * travel * deflect,
    );
  }

  /** Each frame the arrow on the ring points where the water is going, so the dial always shows the aim. */
  private _showAim(): void {
    const nozzle = this._d.nozzle();
    const aim = this._d.input.getPointer();
    const a = Math.atan2(aim.y - nozzle.y, aim.x - nozzle.x);
    const r = SIZE / 2 - 2;
    this._arrow.setPosition(this._x + Math.cos(a) * r, this._y + Math.sin(a) * r).setRotation(a);
    if (!this._active) {
      this._knob.setPosition(this._x + Math.cos(a) * 12, this._y + Math.sin(a) * 12);
    }
  }

  /** Moves the crosshair by the stick (squared, so small nudges are fine) and hands it to the aim. */
  private _steer(delta: number): void {
    if (this._cursor.x === 0 && this._cursor.y === 0) {
      this._cursor = { x: view.centreX, y: view.top + (view.bottom - view.top) * START_Y_SHARE };
    }
    const s = this._stick;
    const m = Math.hypot(s.x, s.y);
    if (m > 0) {
      const speed = (MAX_SPEED * m * m * delta) / 1000 / m;
      this._cursor.x = Math.min(view.right, Math.max(view.left, this._cursor.x + s.x * speed));
      this._cursor.y = Math.min(view.bottom, Math.max(view.top, this._cursor.y + s.y * speed));
    }
    this._d.input.setAimOverride(this._cursor);
  }

  /** Shown only where touch controls are wanted. */
  private _follow(_time?: number, delta = 16): void {
    const wanted = usesTouchControls(this._d.scene.sys.game, this._d.input.isTouchAim());
    this._d.input.touchSteers = wanted;
    if (wanted) {
      this._steer(delta);
      this._showAim();
    } else if (this._shown) this._d.input.setAimOverride(null);
    if (wanted === this._shown) return;
    this._shown = wanted;
    this._ring.setVisible(wanted);
    this._arrow.setVisible(wanted);
    this._knob.setVisible(wanted);
    if (wanted) this._zone.setInteractive();
    else this._zone.disableInteractive();
  }

  private _place(): void {
    this._x = view.left + EDGE + SIZE / 2 + (view.portrait ? 0 : 16);
    this._y = fromBottom(720 - (view.portrait ? LIFT_UPRIGHT : LIFT_SIDEWAYS) - SIZE / 2);
    this._ring.setPosition(this._x, this._y);
    this._knob.setPosition(this._x, this._y);
    this._zone.setPosition(this._x, this._y);
  }
}
