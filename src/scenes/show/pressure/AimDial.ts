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
/** The aim never swings closer to the nozzle than this, px. */
const MIN_REACH = 160;

export interface AimDialDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  /** Where the water leaves the blaster. */
  readonly nozzle: () => { readonly x: number; readonly y: number };
}

export class AimDial {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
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
    this._zone = scene.add
      .zone(0, 0, Math.max(SIZE, MIN_TAP), Math.max(SIZE, MIN_TAP))
      .setDepth(DEPTH)
      .setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      _d.input.claimPointer(p.id);
      this._drag(p);
    });
    this._zone.on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this._drag(p));
    const release = (p: Phaser.Input.Pointer): void => {
      _d.input.releasePointer(p.id);
      _d.input.setAimOverride(null);
      this._knob.setPosition(this._x, this._y);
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
    this._zone.destroy();
  }

  /** Swings the aim to the finger's angle about the dial, at the distance the aim already had. */
  private _drag(p: Phaser.Input.Pointer): void {
    const d = this._d;
    const a = Math.atan2(p.worldY - this._y, p.worldX - this._x);
    const nozzle = d.nozzle();
    const current = d.input.getPointer();
    const reach = Math.max(MIN_REACH, Math.hypot(current.x - nozzle.x, current.y - nozzle.y));
    d.input.setAimOverride({
      x: nozzle.x + Math.cos(a) * reach,
      y: nozzle.y + Math.sin(a) * reach,
    });
    const r = SIZE / 2 - KNOB / 2;
    this._knob.setPosition(this._x + Math.cos(a) * r, this._y + Math.sin(a) * r);
  }

  /** Shown only where touch controls are wanted. */
  private _follow(): void {
    const wanted = usesTouchControls(this._d.scene.sys.game, this._d.input.isTouchAim());
    if (wanted === this._shown) return;
    this._shown = wanted;
    this._ring.setVisible(wanted);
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
