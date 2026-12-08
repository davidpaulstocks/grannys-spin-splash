/**
 * Dev-only handle on the map, from the browser console (`window.__mapDebug`), so it can be
 * inspected and driven without a person at the controls. Loaded only when `import.meta.env.DEV`.
 *
 *   __mapDebug.state()            // scroll, max scroll, which axis, selected, next, open and restored places
 *   __mapDebug.scrollTo('space')  // scrolls so that place is in the middle of the window
 *   __mapDebug.choose('kitchen')  // taps a place as a finger would
 *   __mapDebug.step(2000)         // advances the game 2 s by hand, drawing every frame
 */

import type Phaser from 'phaser';

import type { MapScene } from '../scenes/MapScene';
import type { MapDebugState } from '../scenes/map/mapDebugState';

const FRAME_MS = 1000 / 60;
const SCENE_KEY = 'MapScene';

/** What the console gets. */
export interface MapDebug {
  scene(): MapScene | null;
  state(): MapDebugState | null;
  scrollTo(id: string): void;
  choose(id: string): void;
  step(ms: number): void;
}

/** Builds the console helper over the running game. */
export function installMapDebug(game: Phaser.Game): MapDebug {
  let clock = 0;
  let stopped = false;
  const scene = (): MapScene | null =>
    game.scene.isActive(SCENE_KEY) ? (game.scene.getScene(SCENE_KEY) as MapScene) : null;
  return {
    scene,
    state: () => scene()?.debugState() ?? null,
    scrollTo: (id) => scene()?.debugScrollTo(id),
    choose: (id) => scene()?.choosePlace(id),
    step: (ms) => {
      if (!stopped) {
        game.loop.sleep();
        clock = game.loop.time + 100;
        stopped = true;
      }
      for (let elapsed = 0; elapsed < ms; elapsed += FRAME_MS) {
        clock += FRAME_MS;
        game.loop.step(clock);
      }
    },
  };
}
