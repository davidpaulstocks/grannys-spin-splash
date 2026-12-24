/**
 * The painted treasure chest in the purse row (docs/PURSE_ART.md): five states on one canvas, swapped
 * by how full the bar is (shut, ajar, open, overflowing, overflowing with gold bars and a bag), stood
 * on its feet so a swap never jumps. It jiggles, trembles, shakes and deflates as the drawn bag did,
 * but grows by changing state, not by bulging. Until its picture is in, the drawn bag shows instead.
 */

import type Phaser from 'phaser';

import { PURSE_CHEST_BODY } from './purseArt.data';
import { CHEST_STATES } from './purseArtLoad';

/** The chest is shown this tall (its whole canvas), logical px. */
export const CHEST_PX = 62;
const [BODY_L, , BODY_R] = PURSE_CHEST_BODY;

export class PurseChest {
  private readonly _img: Phaser.GameObjects.Image;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
  ) {
    this._img = _scene.add.image(0, 0, '__DEFAULT').setDepth(depth).setVisible(false);
  }

  /**
   * Shows chest state `state` (0 to 4) with its body's middle at `x` and its feet at `bottom`, scaled
   * by `sx`, `sy`, turned `rot`. False (and hidden) while its picture is not in.
   */
  paint(
    x: number,
    bottom: number,
    state: number,
    look: { sx: number; sy: number; rot: number },
    alpha: number,
  ): boolean {
    const f = CHEST_STATES[Math.max(0, Math.min(CHEST_STATES.length - 1, state))];
    if (!f || !this._scene.textures.exists(f.key)) {
      this._img.setVisible(false);
      return false;
    }
    if (this._img.texture.key !== f.key)
      this._img.setTexture(f.key).setOrigin((BODY_L + BODY_R) / 2 / f.w, 1);
    const s = CHEST_PX / f.h;
    this._img
      .setVisible(alpha > 0)
      .setPosition(x, bottom)
      .setScale(s * look.sx, s * look.sy)
      .setRotation(look.rot)
      .setAlpha(alpha);
    return true;
  }

  hide(): void {
    this._img.setVisible(false);
  }

  destroy(): void {
    this._img.destroy();
  }
}
