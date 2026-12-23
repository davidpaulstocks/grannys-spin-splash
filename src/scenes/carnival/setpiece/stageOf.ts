/** One set-piece stage a scene, made on first use and put away with the scene (keeps the scene file short). */

import type Phaser from 'phaser';

import type { WaveDirector } from '../waveDirector';
import type { ScenePieces } from '../sceneHosts';
import { SetPieceStage } from './SetPieceStage';
import { registerSetPieceDebug } from './setPieceDebug';

const stages = new WeakMap<Phaser.Scene, SetPieceStage>();

/** The scene's stage (made now if it has none). */
export function stageOf(
  scene: Phaser.Scene,
  pieces: () => ScenePieces,
  director: WaveDirector,
): SetPieceStage {
  let s = stages.get(scene);
  if (!s) {
    const p = pieces();
    s = new SetPieceStage(scene, p, p.placeId, p.state, () => director.spec.inRound);
    stages.set(scene, s);
    registerSetPieceDebug(p, director, s);
  }
  return s;
}

/** Puts the scene's stage away. */
export function dropStage(scene: Phaser.Scene): void {
  stages.get(scene)?.destroy();
  stages.delete(scene);
}
