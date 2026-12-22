/** The big round FIRE button of the stick scheme: hold to stream, tap to blast; painted if the picture loaded. */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { fromBottom, keepPlaced, view } from '../../../utils/view';
import { CTL } from './controls.data';
import { claim, unclaim } from './schemeTypes';

export const FIRE_PICTURE = { key: 'ui_fire', path: 'sprites/ui/buttons/fire.webp' } as const;
const BAKED = 'ctl-fire';
const LIFT = 104;

export class FireBtn {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _id: number | null = null;
  private _x = 0;
  private _y = 0;
  private readonly _painted: boolean;

  /** `onDown` fires the first blast; `onHold(true|false)` is the trigger. */
  constructor(
    _scene: Phaser.Scene,
    onDown: () => void,
    private readonly _onHold: (held: boolean) => void,
  ) {
    const half = CTL.fireSizePx / 2 + 6;
    bakeGraphics(_scene, BAKED, half, (g) => {
      g.fillStyle(COLOUR.ink, 0.35).fillCircle(0, 6, half - 6);
      g.fillStyle(COLOUR.heatOrange, 1).fillCircle(0, 0, half - 6);
      g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, 0, half - 6);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 10, 17).fillTriangle(-15, 5, 15, 5, 0, -26);
    });
    this._painted = _scene.textures.exists(FIRE_PICTURE.key);
    this._img = _scene.add.image(0, 0, this._painted ? FIRE_PICTURE.key : BAKED).setDepth(390);
    this._size(1);
    this._zone = _scene.add
      .zone(0, 0, CTL.fireSizePx, CTL.fireSizePx)
      .setDepth(390)
      .setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      claim(p.id);
      this._id = p.id;
      this._size(0.92);
      this._onHold(true);
      onDown();
    });
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._id = null;
      unclaim(p.id);
      this._size(1);
      this._onHold(false);
    };
    _scene.input.on('pointerup', up);
    _scene.input.on('pointerupoutside', up);
    keepPlaced(_scene, () => this._place());
  }

  get centre(): { x: number; y: number } {
    return { x: this._x, y: this._y };
  }

  private _size(k: number): void {
    if (this._painted) this._img.setDisplaySize(CTL.fireSizePx * 1.1 * k, CTL.fireSizePx * 1.1 * k);
    else this._img.setScale(BAKED_SCALE * k);
  }

  private _place(): void {
    this._x = view.right - CTL.fireEdgePx - CTL.fireSizePx / 2 - 8;
    this._y = fromBottom(720 - LIFT - CTL.fireSizePx / 2);
    this._img.setPosition(this._x, this._y);
    this._zone.setPosition(this._x, this._y);
  }

  destroy(): void {
    this._img.destroy();
    this._zone.destroy();
  }
}
