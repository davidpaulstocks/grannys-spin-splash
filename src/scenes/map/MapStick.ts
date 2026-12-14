/**
 * The map's walking stick (owner, 2026-12-14: "on mobile, keep a consistent movement approach: use
 * the joystick to move the gun, and then, between worlds, you move the joystick to move the
 * Granny"). On a touch screen a ring with a knob sits where the show's aim dial sits; pushing it
 * walks Granny that way, at once and for as long as it is held.
 */

import Phaser from 'phaser';

import { MIN_TAP } from '../../ui/menu/menuFrame';
import { usesTouchControls } from '../../ui/touchControls';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { fromBottom, keepPlaced, view } from '../../utils/view';

const SIZE = 112;
const KNOB = 44;
const DEPTH = 390;
const EDGE = 16;
const LIFT = 104;
const DEAD_ZONE = 0.2;
const KEY = { ring: 'map-stick-ring', knob: 'map-stick-knob' } as const;

export class MapStick {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _x = 0;
  private _y = 0;
  private _shown = true;

  /** `onDir` gets a unit direction while the stick is pushed, null when it is let go. */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _onDir: (dir: { dirX: number; dirY: number } | null) => void,
    private readonly _wanted: () => boolean,
  ) {
    bakeGraphics(_scene, KEY.ring, SIZE / 2 + 4, (g) => {
      g.fillStyle(COLOUR.ink, 0.25).fillCircle(0, 4, SIZE / 2);
      g.fillStyle(COLOUR.cloud, 0.88).fillCircle(0, 0, SIZE / 2);
      g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, 0, SIZE / 2);
      g.lineStyle(3, COLOUR.waterBlue, 1).strokeCircle(0, 0, SIZE / 2 - 14);
    });
    bakeGraphics(_scene, KEY.knob, KNOB / 2 + 4, (g) => {
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, KNOB / 2);
      g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, KNOB / 2);
      g.fillStyle(0xffffff, 0.5).fillCircle(-7, -8, 7);
    });
    this._ring = _scene.add.image(0, 0, KEY.ring).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._knob = _scene.add
      .image(0, 0, KEY.knob)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 1);
    this._zone = _scene.add
      .zone(0, 0, Math.max(SIZE * 1.5, MIN_TAP), Math.max(SIZE * 1.5, MIN_TAP))
      .setDepth(DEPTH)
      .setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => this._drag(p));
    this._zone.on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && this._drag(p));
    const release = (): void => {
      this._onDir(null);
      this._knob.setPosition(this._x, this._y);
      this._ring.clearTint();
    };
    this._zone.on('pointerup', release);
    this._zone.on('pointerout', release);
    keepPlaced(_scene, () => this._place());
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._follow, this);
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._follow();
  }

  destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._follow, this);
    this._ring.destroy();
    this._knob.destroy();
    this._zone.destroy();
  }

  private _drag(p: Phaser.Input.Pointer): void {
    this._ring.setTint(COLOUR.sunnyGold);
    const dx = p.worldX - this._x;
    const dy = p.worldY - this._y;
    const a = Math.atan2(dy, dx);
    const deflect = Math.min(1, Math.hypot(dx, dy) / (SIZE * 0.5));
    const travel = SIZE / 2 - KNOB / 2;
    this._knob.setPosition(
      this._x + Math.cos(a) * travel * deflect,
      this._y + Math.sin(a) * travel * deflect,
    );
    this._onDir(deflect < DEAD_ZONE ? null : { dirX: Math.cos(a), dirY: Math.sin(a) });
  }

  private _follow(): void {
    const wanted = this._wanted();
    if (wanted === this._shown) return;
    this._shown = wanted;
    this._ring.setVisible(wanted);
    this._knob.setVisible(wanted);
    if (wanted) this._zone.setInteractive();
    else this._zone.disableInteractive();
  }

  private _place(): void {
    this._x = view.left + EDGE + SIZE / 2 + (view.portrait ? 0 : 16);
    this._y = fromBottom(720 - LIFT - SIZE / 2);
    this._ring.setPosition(this._x, this._y);
    this._knob.setPosition(this._x, this._y);
    this._zone.setPosition(this._x, this._y);
  }
}

/** Whether this device should show the stick: a handheld, or a finger in use. */
export function stickWanted(scene: Phaser.Scene): boolean {
  return usesTouchControls(scene.sys.game, scene.input.activePointer.wasTouch);
}
