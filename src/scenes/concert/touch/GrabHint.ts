/** The painted hand that teaches "drag the gun": it rests on the gun's place and slides side to side, over and over, until stopped. */

import type Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { TEACH_DEPTH } from '../teach/teach.data';

const SWING_PX = 120;
const SWING_MS = 700;

export class GrabHint {
  private readonly _hand: Phaser.GameObjects.Container;

  constructor(
    private readonly _scene: Phaser.Scene,
    at: { readonly x: number; readonly y: number },
  ) {
    this._hand = _scene.add
      .container(at.x - SWING_PX, at.y, [handPicture(_scene)])
      .setDepth(TEACH_DEPTH)
      .setScale(1.3);
    _scene.tweens.add({
      targets: this._hand,
      x: at.x + SWING_PX,
      duration: SWING_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  stop(): void {
    this._scene.tweens.killTweensOf(this._hand);
    this._hand.destroy();
  }
}
