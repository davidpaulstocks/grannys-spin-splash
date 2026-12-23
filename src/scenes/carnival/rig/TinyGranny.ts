/**
 * A giant's tiny Granny (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 4.3): scale classes 5
 * and 6 are painted with no hands and no Granny, so the chosen granny's own back picture (her playing
 * pose, loaded at start-up) stands at the controls, on the point the kit names, a tenth or a twentieth
 * of the launcher's height, turning, sinking and fading with it. Where to stand is `tinyGrannyPlace`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { saveManager } from '../../../systems/SaveManager';
import { tinyGrannyPlace } from '../launchers/art/newArtRules';
import type { Seat } from './frameRules';

export class TinyGranny {
  private _img: Phaser.GameObjects.Image | null = null;
  private readonly _key: string;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _at: Seat,
    private readonly _share: number,
    private readonly _depth: number,
  ) {
    this._key = SPRITE_KEYS.grannyPose(saveManager.load().selectedGrannyId, 'back');
  }

  /** One frame: stands her on the rig picture `base` (its headroom `top`), at `alpha`; nothing while her picture is not in. */
  sync(base: Phaser.GameObjects.Image, top: number, alpha: number): void {
    if (!this._img) {
      if (!this._scene.textures.exists(this._key)) return;
      this._img = this._scene.add.image(0, 0, this._key).setOrigin(0.5, 1).setDepth(this._depth);
    }
    const at = tinyGrannyPlace(
      {
        x: base.x,
        y: base.y,
        width: base.displayWidth,
        height: base.displayHeight,
        rotation: base.rotation,
        top,
      },
      this._at,
      this._share,
    );
    const img = this._img;
    img
      .setPosition(at.x, at.y)
      .setRotation(at.rotation)
      .setDisplaySize((img.width / Math.max(1, img.height)) * at.height, at.height)
      .setAlpha(alpha)
      .setVisible(alpha > 0.01);
  }

  /** Takes her picture away with the rig. */
  destroy(): void {
    this._img?.destroy();
  }
}
