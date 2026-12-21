/**
 * Dev-only handle on the Colour-In Tour, from the browser console (`window.__restoreDebug`), so a
 * place can be driven and inspected without a person at the controls (the browser pane throttles
 * frames). Loaded only when `import.meta.env.DEV`.
 *
 *   __restoreDebug.state()          // place, verse, padlocks, leader, bus, each musician's state and soak
 *   __restoreDebug.soak(0, 5)       // 5 s of water on seat 0, as if aimed at it
 *   __restoreDebug.bringBack(1)     // seat 1 back at once
 *   __restoreDebug.finishStage()    // the rest of the current verse back
 *   __restoreDebug.skipTo('padlock2') // also 'firstBack', 'padlock1', 'padlock3', 'leaderBack', 'busLeaves'
 *   __restoreDebug.step(3000)       // advances the game 3 s by hand, drawing every frame
 */

import type Phaser from 'phaser';

import type { RestoreScene } from '../scenes/RestoreScene';
import type { RestoreDebugState, RestoreMark } from '../scenes/restore/restore.types';
import { RESTORE_SCENE } from '../scenes/restore/restoreRouting';
import { stepGame } from './stepper';

/** What the console gets. */
export interface RestoreDebug {
  /** The running scene, or null when none is. */
  scene(): RestoreScene | null;
  state(): RestoreDebugState | null;
  soak(seat: number, seconds: number): void;
  bringBack(seat: number): void;
  finishStage(): void;
  skipTo(mark: RestoreMark): void;
  step(ms: number): void;
}

/** Builds the console helper over the running game. */
export function installRestoreDebug(game: Phaser.Game): RestoreDebug {
  const scene = (): RestoreScene | null =>
    game.scene.isActive(RESTORE_SCENE)
      ? (game.scene.getScene(RESTORE_SCENE) as RestoreScene)
      : null;
  const hooks = (): ReturnType<RestoreScene['debugHooks']> => scene()?.debugHooks() ?? null;
  return {
    scene,
    state: () => hooks()?.state() ?? null,
    soak: (seat, seconds) => hooks()?.soak(seat, seconds),
    bringBack: (seat) => hooks()?.bringBack(seat),
    finishStage: () => hooks()?.finishStage(),
    skipTo: (mark) => hooks()?.skipTo(mark),
    step: (ms) => stepGame(game, ms),
  };
}
