/** The one painted glove (lane 6): mimes three scrubs over a target, rests, repeats; fades with the stillness. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import { HAND } from './guide.data';
import { approach, handPlace } from './guideRules';

const FALLBACK_KEY = 'restore_guide_hand_fallback';
const FALLBACK_R = 14;

export class HintHand {
  private readonly _image: Phaser.GameObjects.Image;
  private _alpha = 0;
  private _age = 0;
  private _on = false;
  private _from: { x: number; y: number } = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    if (scene.textures.exists(SPRITE_KEYS.hintHand)) {
      const picture = scene.add.image(0, 0, SPRITE_KEYS.hintHand);
      picture
        .setOrigin(HAND_TIP.x, HAND_TIP.y)
        .setScale((HAND_DISPLAY_HEIGHT * HAND.heightScale) / picture.height);
      this._image = picture;
    } else {
      bakeGraphics(scene, FALLBACK_KEY, FALLBACK_R + 4, (g) => {
        g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, FALLBACK_R);
        g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, FALLBACK_R);
      });
      this._image = addBaked(scene, FALLBACK_KEY);
    }
    this._image
      .setDepth(RESTORE_DEPTH.guide + 1)
      .setVisible(false)
      .setAlpha(0);
  }

  /** True while the glove is on show. */
  get visible(): boolean {
    return this._on;
  }

  /**
   * Scrubs over (x, y) on a target of radius `r`; `delta` ms since the last call. When it first
   * appears it glides there from `from` (the pointer's last place), so the player sees where to go.
   */
  show(x: number, y: number, r: number, delta: number, from: { x: number; y: number }): void {
    if (!this._on) {
      this._age = 0;
      this._from = { x: from.x, y: from.y };
    }
    this._on = true;
    this._age += delta;
    const at = handPlace(this._age, this._from, { x, y }, r);
    this._alpha = approach(
      this._alpha,
      at.resting ? HAND.restAlpha : HAND.scrubAlpha,
      delta,
      HAND.fadeMs,
    );
    this._image.setVisible(true).setPosition(at.x, at.y).setAlpha(this._alpha);
  }

  /** Takes the glove away at once (soak rose, or nothing is left to scrub). */
  hide(): void {
    this._on = false;
    this._alpha = 0;
    this._image.setVisible(false).setAlpha(0);
  }

  destroy(): void {
    this._image.destroy();
  }
}
