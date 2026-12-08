/**
 * Holds a scene on its last frame until the next scene's pictures are in (rules in
 * `artGateRules.ts`), and fetches pictures in the background a place ahead. A picture that fails
 * is asked for once more.
 */

import type Phaser from 'phaser';

import { ART_GATE_TIMEOUT_MS, gateStep } from './artGateRules';

/** A picture to fetch. */
export interface ArtPicture {
  readonly key: string;
  readonly path: string;
}

/** How often the gate looks, ms. */
const POLL_MS = 100;

/** Queues the pictures not in the cache on the scene's loader and starts it; returns how many were queued. */
export function fetchPictures(scene: Phaser.Scene, pictures: readonly ArtPicture[]): number {
  const missing = pictures.filter((p) => !scene.textures.exists(p.key));
  for (const p of missing) scene.load.image(p.key, p.path);
  if (missing.length > 0 && !scene.load.isLoading()) scene.load.start();
  return missing.length;
}

/**
 * Fetches `pictures` and calls `then` once when they are all in, or when the wait is over
 * (`timeoutMs`, or a picture that failed twice): `then` runs at once when nothing is missing.
 */
export function holdForPictures(
  scene: Phaser.Scene,
  pictures: readonly ArtPicture[],
  then: () => void,
  timeoutMs: number = ART_GATE_TIMEOUT_MS,
): void {
  const missing = (): number => pictures.filter((p) => !scene.textures.exists(p.key)).length;
  if (missing() === 0) {
    then();
    return;
  }
  const started = performance.now();
  let retried = false;
  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    timer.remove();
    then();
  };
  const timer = scene.time.addEvent({
    delay: POLL_MS,
    loop: true,
    callback: () => {
      const step = gateStep(
        missing(),
        performance.now() - started,
        scene.load.isLoading(),
        retried,
        timeoutMs,
      );
      if (step === 'go' || step === 'timeout') finish();
      else if (step === 'retry') {
        retried = true;
        fetchPictures(scene, pictures);
      }
    },
  });
  fetchPictures(scene, pictures);
}

/** Fetches `pictures` in the background and asks once more, a moment after the loader is idle, for any that failed. */
export function prefetchPictures(scene: Phaser.Scene, pictures: readonly ArtPicture[]): void {
  if (fetchPictures(scene, pictures) === 0) return;
  scene.load.once('complete', () => {
    if (!scene.sys.isActive()) return;
    fetchPictures(scene, pictures);
  });
}
