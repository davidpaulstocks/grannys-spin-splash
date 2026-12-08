/**
 * The small rounded loading bar (the one BootScene uses), centred, shown while the map's opening
 * panels load: on a slow link the screen would otherwise be blank until they arrive. It takes
 * itself away when loading is complete. `initialPanels` says which panels those are: only the ones
 * around where Granny starts (the rest are fetched as she walks, `MapPanels.ts`).
 */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import type { MapModel } from './mapModel';
import { panelsWanted } from './panelRules';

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

/** The opening view's lookahead is shorter than the walking one: only the panels she can reach in the first moments. */
const OPENING_LOOKAHEAD = 0.4;
/** Where in the window the opening view puts Granny (the camera's own share). */
const OPENING_FRACTION = 0.45;

/**
 * The panels to load with the scene: those around Granny's start (`startAlong`, along the scroll axis).
 * The tall map also loads its first panel, whose top rows give the sky its colour.
 */
export function initialPanels(
  model: MapModel,
  startAlong: number,
  windowLength: number,
): readonly number[] {
  const scroll = startAlong - windowLength * OPENING_FRACTION;
  const wanted = panelsWanted(model.slices, scroll, windowLength, OPENING_LOOKAHEAD);
  return model.wide || wanted.includes(0) ? wanted : [0, ...wanted];
}
