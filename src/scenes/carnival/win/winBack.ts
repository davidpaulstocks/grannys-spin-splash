/** What the end-of-place moment draws behind its card: the world just played dimmed, and the next world as its own first frame will draw it, under the sky its opening wears. */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../../config';
import { loadedBackgroundKey } from '../../../entities/world/worldBackgrounds';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { WIN_DEPTH, WIN_LOOK } from './win.data';

export interface WinBack {
  readonly dim: Phaser.GameObjects.Image;
  readonly world: Phaser.GameObjects.Image;
  readonly tint: Phaser.GameObjects.Image;
}

export function winBack(scene: Phaser.Scene, next: string | null): WinBack {
  const full = (key: string, depth: number): Phaser.GameObjects.Image =>
    scene.add
      .image(view.centreX, view.centreY, key)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setDepth(depth)
      .setAlpha(0);
  const dim = full(ART.dim, WIN_DEPTH.dim);
  const tint = full(ART.white, WIN_DEPTH.tint).setTint(WIN_LOOK.openTint);
  const bg = next ? loadedBackgroundKey(scene, next) : undefined;
  // Covering the screen; paper if its painting is late.
  const world = bg
    ? scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, bg).setDepth(WIN_DEPTH.world).setAlpha(0)
    : full(ART.white, WIN_DEPTH.world).setTint(COLOUR.cloud);
  if (bg) world.setScale(Math.max(view.width / world.width, view.height / world.height));
  return { dim, world, tint };
}
