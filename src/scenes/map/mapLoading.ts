/**
 * The small rounded loading bar (the one BootScene uses), centred, shown while the map's opening
 * panels load: on a slow link the screen would otherwise be blank until they arrive. It takes
 * itself away when loading is complete. `initialPanels` says which panels those are: only the ones
 * around where Granny starts (the rest are fetched as she walks, `MapPanels.ts`).
 */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';

const BAR_WIDTH = 480;
const BAR_HEIGHT = 20;
const TRACK_ALPHA = 0.25;

/** Draws the bar and fills it as the scene's loader reports progress. */
export function showLoadingBar(scene: Phaser.Scene): void {
  const x = view.centreX - BAR_WIDTH / 2;
  const y = view.centreY - BAR_HEIGHT / 2;
  const track = scene.add.graphics();
  track.fillStyle(COLOUR.softSlate, TRACK_ALPHA);
  track.fillRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
  const fill = scene.add.graphics();
  const onProgress = (fraction: number): void => {
    fill.clear();
    fill.fillStyle(COLOUR.waterBlue, 1);
    fill.fillRoundedRect(
      x,
      y,
      Math.max(BAR_HEIGHT, BAR_WIDTH * fraction),
      BAR_HEIGHT,
      BAR_HEIGHT / 2,
    );
  };
  scene.load.on(Phaser.Loader.Events.PROGRESS, onProgress);
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    scene.load.off(Phaser.Loader.Events.PROGRESS, onProgress);
    track.destroy();
    fill.destroy();
  });
}

export { initialPanels } from './panelRules';
