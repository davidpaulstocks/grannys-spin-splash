/**
 * Dev-only handle on the map, from the browser console (`window.__mapDebug`), so it can be
 * inspected and driven without a person at the controls. Loaded only when `import.meta.env.DEV`.
 *
 *   __mapDebug.state()            // scroll range, which axis, selected, next, open and restored places, each place's state
 *   __mapDebug.walkTo(0.5, 0.5)   // Granny walks to the middle of the map
 *   __mapDebug.granny()           // her position (map shares), pose, facing, moving, selected place
 *   __mapDebug.step(2000)         // advances the game 2 s by hand, drawing every frame
 */

import type Phaser from 'phaser';

import type { MapScene } from '../scenes/MapScene';
import {
  describeGranny,
  describeMap,
  type MapDebugGranny,
  type MapDebugState,
} from '../scenes/map/mapDebugState';

const FRAME_MS = 1000 / 60;
const SCENE_KEY = 'MapScene';

/** What the console gets. */
export interface MapDebug {
  scene(): MapScene | null;
  state(): MapDebugState | null;
  /** Asks Granny to walk to a point given as shares (0 to 1) of the map's width and height. */
  walkTo(sx: number, sy: number): void;
  /** Where Granny is (shares of the map), which way she faces, whether she moves and the place selected. */
  granny(): MapDebugGranny | null;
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
    state: () => {
      const parts = scene()?.debugParts();
      return parts ? describeMap(parts) : null;
    },
    walkTo: (sx, sy) => scene()?.debugWalkTo(sx, sy),
    granny: () => {
      const parts = scene()?.debugParts();
      return parts ? describeGranny(parts) : null;
    },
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
