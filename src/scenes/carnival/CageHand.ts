/** The painted hand that points at the first lit padlock and presses it, once, until the player's first hit on it. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../ui/hand.data';
import { soloHand } from './soloHand';

const DEPTH = 85;
const BELOW_PX = 70;
const PRESS_PX = 30;
const PRESS_MS = 380;

export class CageHand {
  private _img: Phaser.GameObjects.Image | null = null;

  constructor(private readonly _scene: Phaser.Scene) {}

  get showing(): boolean {
    return this._img !== null;
  }

  /** Fingertip on (x, y) from below, pressing. Does nothing if the picture is not loaded. */
  show(x: number, y: number): void {
    if (this._img || !this._scene.textures.exists(SPRITE_KEYS.hintHand)) return;
    const h = this._scene.add
      .image(x, y + BELOW_PX, SPRITE_KEYS.hintHand)
      .setDepth(DEPTH)
      .setOrigin(HAND_TIP.x, HAND_TIP.y);
    h.setScale(HAND_DISPLAY_HEIGHT / h.height);
    this._scene.tweens.add({
      targets: h,
      y: y + BELOW_PX - PRESS_PX,
      duration: PRESS_MS,
      yoyo: true,
      repeat: -1,
    });
    this._img = h;
    soloHand(this._scene, h);
  }

  hide(): void {
    if (!this._img) return;
    this._scene.tweens.killTweensOf(this._img);
    this._img.destroy();
    this._img = null;
  }
}
