/** The hint hand: points at the field and presses once, until the first shot (never blocks input). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../ui/hand.data';
import { view } from '../../utils/view';
import { FIRST_SHOT_GRACE_MS } from './carnival.data';

const DEPTH = 80;
const FADE_IN_MS = 300;
const FADE_DELAY_MS = 400;
const PRESS_PX = 26;
const PRESS_MS = 360;
const PRESS_DELAY_MS = 700;

export class FirstHand {
  private _img: Phaser.GameObjects.Image | null = null;

  constructor(scene: Phaser.Scene) {
    if (!scene.textures.exists(SPRITE_KEYS.hintHand)) return;
    const h = scene.add
      .image(view.centreX, view.centreY, SPRITE_KEYS.hintHand)
      .setDepth(DEPTH)
      .setOrigin(HAND_TIP.x, HAND_TIP.y);
    h.setScale(HAND_DISPLAY_HEIGHT / h.height).setAlpha(0);
    scene.tweens.add({ targets: h, alpha: 1, duration: FADE_IN_MS, delay: FADE_DELAY_MS });
    scene.tweens.add({
      targets: h,
      y: `+=${PRESS_PX}`,
      duration: PRESS_MS,
      yoyo: true,
      repeat: -1,
      delay: PRESS_DELAY_MS,
    });
    this._img = h;
  }

  /** The first shot has gone: the hand leaves for good. */
  dismiss(): void {
    this._img?.destroy();
    this._img = null;
  }

  /** Fades it out if the run is well under way without a shot. */
  update(runMs: number): void {
    if (this._img && runMs > FIRST_SHOT_GRACE_MS) this._img.setAlpha(0);
  }
}
