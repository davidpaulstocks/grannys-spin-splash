/**
 * The loading screen (`ui/LoadingScreen.ts`: the painting, the bar and Granny), shown while the map's opening
 * panels load: on a slow link the screen would otherwise be blank until they arrive. It takes
 * itself away when loading is complete. `initialPanels` says which panels those are: only the ones
 * around where Granny starts (the rest are fetched as she walks, `MapPanels.ts`).
 */

import Phaser from 'phaser';

import { LoadingScreen } from '../../ui/LoadingScreen';

/** The loading screen's depth in a scene that has nothing else yet. */
const SCREEN_DEPTH = -10;

/** Shows the loading screen (painting, bar, Granny) and fills it as the scene's loader reports progress; it takes itself away when loading is complete. */
export function showLoadingBar(scene: Phaser.Scene): () => void {
  const screen = new LoadingScreen(scene, SCREEN_DEPTH);
  const onProgress = (value: number): void => screen.setProgress(value);
  let up = true;
  const take = (): void => {
    if (!up) return;
    up = false;
    scene.load.off(Phaser.Loader.Events.PROGRESS, onProgress);
    screen.destroy();
  };
  scene.load.on(Phaser.Loader.Events.PROGRESS, onProgress);
  scene.load.once(Phaser.Loader.Events.COMPLETE, take);
  // Returned so a scene that starts before its last pictures land can take the screen away.
  return take;
}

export { initialPanels } from './panelRules';
