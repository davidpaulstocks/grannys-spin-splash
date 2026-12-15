/**
 * Loads a granny's poses when they are needed (2026-12-15). Start-up loads every granny's `front`
 * portrait (the pickers and cards show all of them) but the `back` and `back_firing` poses only for
 * the granny in use; the scenes that play with her queue whatever is still missing in their preload.
 * That keeps about 0.6 MB out of the first download, which is the screen a slow phone waits on.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GRANNY_DEFS } from './granny.data';
import type { GrannyPose } from './granny.types';

const ALL_POSES: readonly GrannyPose[] = ['front', 'back', 'back_firing'];

/** Queues each pose of granny `id` in `poses` that is not loaded yet. For a scene's preload. */
export function queueGrannyPoses(
  scene: Phaser.Scene,
  id: string,
  poses: readonly GrannyPose[] = ALL_POSES,
): void {
  if (!GRANNY_DEFS.some((g) => g.id === id)) return;
  for (const pose of poses) {
    const key = SPRITE_KEYS.grannyPose(id, pose);
    if (scene.textures.exists(key)) continue;
    scene.load.image(key, SPRITE_KEYS.grannyPath(id, pose));
  }
}
