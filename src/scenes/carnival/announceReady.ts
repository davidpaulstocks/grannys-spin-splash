/** The scene is built: tell the funnel, drop the loading screen and expose the scene to the dev checks. */

import type Phaser from 'phaser';

import { carnivalStarted } from '../../systems/funnelCarnival';
import { hideLoadingScreen } from '../../systems/loadingScreen';

export function announceReady(scene: Phaser.Scene): void {
  carnivalStarted();
  hideLoadingScreen();
  (window as unknown as { __carnivalScene?: Phaser.Scene }).__carnivalScene = scene;
}
