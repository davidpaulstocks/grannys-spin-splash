/** The scene is built: tell the funnel, drop the loading screen, quiet the scenes never started (see idleSceneInput) and expose the scene to the dev checks. */

import type Phaser from 'phaser';

import { carnivalStarted } from '../../systems/funnelCarnival';
import { hideLoadingScreen } from '../../systems/loadingScreen';
import { quietIdleScenes } from '../../utils/idleSceneInput';

export function announceReady(scene: Phaser.Scene): void {
  carnivalStarted();
  hideLoadingScreen();
  quietIdleScenes(scene.game);
  (window as unknown as { __carnivalScene?: Phaser.Scene }).__carnivalScene = scene;
}
