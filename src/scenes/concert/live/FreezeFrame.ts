/**
 * The old place's last frame, kept as a picture so the next place can be built, hidden, under a stamp
 * that stands over the place the player has just freed (the Concert is one scene that restarts, so
 * the old place cannot stay on screen any other way). Copied from the game's canvas in the same
 * task as the render that drew it (the one moment a WebGL canvas can be read without a buffer kept).
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { FREEZE_KEY } from './live.data';

/** If no frame is drawn within this long (a hidden tab), the hand-over goes on without a picture. */
const FREEZE_WAIT_MS = 400;

/** Takes the picture after the next render; resolves with an image over the whole view, or null if it could not be taken. */
export function takeFreezeFrame(scene: Phaser.Scene): Promise<Phaser.GameObjects.Image | null> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (image: Phaser.GameObjects.Image | null): void => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve(image);
    };
    const timer = window.setTimeout(() => finish(null), FREEZE_WAIT_MS);
    scene.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
      try {
        const source = scene.game.canvas;
        if (scene.textures.exists(FREEZE_KEY)) scene.textures.remove(FREEZE_KEY);
        const copy = scene.textures.createCanvas(FREEZE_KEY, source.width, source.height);
        if (!copy) return finish(null);
        copy.context.drawImage(source, 0, 0);
        copy.refresh();
        const image = scene.add
          .image(view.left, view.top, FREEZE_KEY)
          .setOrigin(0)
          .setDisplaySize(view.width, view.height);
        finish(image);
      } catch {
        finish(null);
      }
    });
  });
}

/** Frees the picture's texture. */
export function releaseFreezeFrame(scene: Phaser.Scene): void {
  if (scene.textures.exists(FREEZE_KEY)) scene.textures.remove(FREEZE_KEY);
}
