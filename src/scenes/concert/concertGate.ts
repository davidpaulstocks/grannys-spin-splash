/**
 * The Concert's art gate: queues the place's pictures, builds the scene when they are all in or
 * after a hard cap (3 s at the game's start, 6 s between places), whichever comes first. Pictures
 * still on the way keep loading and the scene's own stand-ins show until they land. A picture that
 * fails is asked for once more, quietly.
 */

import Phaser from 'phaser';

import { gateCapMs, retryDue } from './concertGateRules';
import { QUIET_RETRY_MS } from './concertGate.data';
import { showConcertLoading } from './concertLoad';

/** True until the first Concert scene has started in this page. */
let firstStart = true;

/** Queues pictures with `queue`, then calls `then` once: when loaded, or when the cap passes. `quiet` means the scene already shows something and the loading screen is left out. */
export function gateConcertArt(
  scene: Phaser.Scene,
  queue: () => void,
  then: () => void,
  quiet = false,
): void {
  const cap = gateCapMs(firstStart);
  firstStart = false;
  queue();
  if (scene.load.list.size === 0) {
    then();
    return;
  }
  const started = performance.now();
  const failed: { key: string; url: string }[] = [];
  let retried = false;
  let done = false;
  let timer = 0;
  let takeScreen = (): void => undefined;
  const finish = (): void => {
    if (done) return;
    done = true;
    window.clearTimeout(timer);
    takeScreen();
    if (scene.sys.isActive()) then();
  };
  scene.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) => {
    if (file.type === 'image' && typeof file.url === 'string') {
      failed.push({ key: file.key, url: file.url });
    }
  });
  scene.load.on(Phaser.Loader.Events.COMPLETE, () => {
    if (done) return;
    const elapsed = performance.now() - started;
    if (!retryDue(failed.length, retried, elapsed, cap)) {
      finish();
      return;
    }
    retried = true;
    const again = failed.splice(0);
    window.setTimeout(() => {
      if (done || !scene.sys.isActive()) return;
      for (const f of again) if (!scene.textures.exists(f.key)) scene.load.image(f.key, f.url);
      if (scene.load.list.size === 0) finish();
      else scene.load.start();
    }, QUIET_RETRY_MS);
  });
  if (!quiet) takeScreen = showConcertLoading(scene);
  timer = window.setTimeout(finish, cap);
  scene.load.start();
}
