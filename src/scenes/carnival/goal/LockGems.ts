/**
 * The three gems of the premium padlock (pink, blue, mint): each milestone passed sets its gem in its
 * socket with a pop (it swells past its size and settles); a socket not reached stays empty. The gems
 * ride the padlock's pose (its swell, its wobble) and step back when the padlock goes.
 */

import type Phaser from 'phaser';

import { PADLOCK_GEM_SHARE, PADLOCK_SOCKETS } from './padlockArt.data';
import { PADLOCK_ART } from './padlockPictures';
import { gemPop, onLock, type LockPose } from './padlockRules';

export class LockGems {
  private readonly _imgs: Phaser.GameObjects.Image[];
  /** How long each gem has been set, ms (-1: its socket is empty). */
  private readonly _ms: number[];

  constructor(private readonly _scene: Phaser.Scene) {
    this._imgs = PADLOCK_ART.gems.map(() => _scene.add.image(0, 0, '__DEFAULT').setVisible(false));
    this._ms = this._imgs.map(() => -1);
  }

  /** One frame: the first `set` gems in their sockets on a padlock at `pose` (popping in when new), drawn at `depth`. */
  update(dtMs: number, pose: LockPose, set: number, depth: number, alpha: number): void {
    this._imgs.forEach((img, i) => {
      const socket = PADLOCK_SOCKETS[i];
      const key = PADLOCK_ART.gems[i] ?? '';
      if (i >= set || !socket || !this._scene.textures.exists(key)) {
        this._ms[i] = -1;
        img.setVisible(false);
        return;
      }
      const prev = this._ms[i] ?? -1;
      const ms = prev < 0 ? 0 : prev + dtMs;
      this._ms[i] = ms;
      if (img.texture.key !== key) img.setTexture(key);
      const at = onLock(pose, socket.x, socket.y);
      const side = PADLOCK_GEM_SHARE * pose.h * gemPop(ms);
      img
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setDisplaySize(side, side)
        .setRotation(pose.angle)
        .setAlpha(alpha)
        .setDepth(depth);
    });
  }

  /** Hides the gems (they keep whether they are set). */
  hide(): void {
    for (const img of this._imgs) img.setVisible(false);
  }

  /** Removes the gems' pictures (the scene is closing). */
  destroy(): void {
    for (const img of this._imgs) img.destroy();
  }
}
