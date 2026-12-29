/** The painted hand for the session's first angry bomb: it follows the bomb and taps at it, until the bomb is shot or lands. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { soloHand } from '../soloHand';

const DEPTH = 85;
const BELOW_PX = 46;
const TAP_PX = 22;
const TAP_HZ = 2.4;

export class ShooterTeach {
  private _img: Phaser.GameObjects.Image | null = null;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Fingertip just under (x, y), tapping up at it; `s` is a clock in seconds. */
  point(x: number, y: number, s: number): void {
    if (!this._img) {
      if (!this._scene.textures.exists(SPRITE_KEYS.hintHand)) return;
      const h = this._scene.add.image(x, y, SPRITE_KEYS.hintHand).setDepth(DEPTH);
      h.setOrigin(HAND_TIP.x, HAND_TIP.y).setScale(HAND_DISPLAY_HEIGHT / h.height);
      this._img = h;
      soloHand(this._scene, h);
    }
    const tap = Math.abs(Math.sin(s * TAP_HZ * Math.PI)) * TAP_PX;
    this._img.setPosition(x, y + BELOW_PX + tap);
  }

  hide(): void {
    this._img?.destroy();
    this._img = null;
  }
}
