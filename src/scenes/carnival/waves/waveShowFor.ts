/** The one wave show of a scene, made on first use (the scene's own class is full): a scene restart makes a fresh one. */

import Phaser from 'phaser';

import type { ScenePieces } from '../sceneHosts';
import type { WaveDirector } from '../waveDirector';
import { WaveShow } from './WaveShow';

const SHOWS = new WeakMap<Phaser.Scene, WaveShow>();

/** The wave show of `scene`, for `director`; `pieces` is asked only when it has to be made. */
export function waveShowFor(
  scene: Phaser.Scene,
  director: WaveDirector,
  pieces: () => ScenePieces,
): WaveShow {
  let show = SHOWS.get(scene);
  if (!show || show.director !== director) {
    show = new WaveShow(pieces(), director);
    SHOWS.set(scene, show);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => SHOWS.delete(scene));
  }
  return show;
}
