/** The frozen last frame of the old place (or a plain cover when none could be taken): taken, dimmed under the stamp, dissolved away over the new place. */

import type Phaser from 'phaser';

import { releaseFreezeFrame, takeFreezeFrame } from './FreezeFrame';
import { STAMP } from './live.data';

export class FreezeFrameHolder {
  private _cover: Phaser.GameObjects.GameObject | null = null;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Takes the picture; true when there is one. */
  async take(): Promise<boolean> {
    const image = await takeFreezeFrame(this._scene);
    if (!image) return false;
    image.setDepth(0).setTint(STAMP.dim);
    this._cover = image;
    return true;
  }

  /** A plain cover stands in for the picture. */
  setCover(cover: Phaser.GameObjects.GameObject): void {
    this._cover = cover;
  }

  /** Fades the picture out over `ms` and removes it. */
  dissolve(ms: number): void {
    const cover = this._cover;
    if (!cover) return;
    this._cover = null;
    this._scene.tweens.add({
      targets: cover,
      alpha: 0,
      duration: ms,
      onComplete: () => {
        cover.destroy();
        releaseFreezeFrame(this._scene);
      },
    });
  }

  /** Removes the picture at once. */
  destroy(): void {
    this._cover?.destroy();
    this._cover = null;
    releaseFreezeFrame(this._scene);
  }
}
