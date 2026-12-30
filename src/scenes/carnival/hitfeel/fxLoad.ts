/** Fetches the painted hit effects behind the play, and says whether one is in (until then each effect keeps its baked stand-in). */

import Phaser from 'phaser';

import type { FxArt } from './fxArt.data';

const asked = new WeakMap<Phaser.Scene, Set<string>>();

/** They are asked for once the scene has drawn this many frames: never before the first picture. */
const AFTER_FRAMES = 30;

/** Whether `art` can be drawn now. */
export const fxReady = (scene: Phaser.Scene, art: FxArt): boolean => scene.textures.exists(art.key);

/** Asks for `arts` now, each once a scene. */
export function askFx(scene: Phaser.Scene, arts: readonly FxArt[]): void {
  const mine = asked.get(scene) ?? new Set<string>();
  asked.set(scene, mine);
  const want = arts.filter((a) => !fxReady(scene, a) && !mine.has(a.key));
  if (want.length === 0) return;
  for (const a of want) {
    mine.add(a.key);
    scene.load.spritesheet(a.key, a.path, { frameWidth: a.frameWidth, frameHeight: a.frameHeight });
  }
  scene.load.start();
}

/** Asks for them once the play is on screen. */
export function loadFxLate(scene: Phaser.Scene, arts: readonly FxArt[]): void {
  let frames = 0;
  const e = Phaser.Scenes.Events;
  const step = (): void => {
    if (++frames < AFTER_FRAMES) return;
    scene.events.off(e.RENDER, step);
    askFx(scene, arts);
  };
  // The loader forgets what it was doing when a scene is left, and so does this.
  asked.delete(scene);
  scene.events.on(e.RENDER, step);
  scene.events.once(e.SHUTDOWN, () => scene.events.off(e.RENDER, step));
}
