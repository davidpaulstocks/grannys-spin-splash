/**
 * Holds a scene on its last frame until the next scene's pictures are in (rules in
 * `artGateRules.ts`), and fetches pictures in the background a place ahead. A picture that fails
 * is asked for once more.
 */

import type Phaser from 'phaser';

import { LoadingScreen } from '../ui/LoadingScreen';
import { pageSearch } from '../systems/testSave';
import {
  ART_GATE_TIMEOUT_MS,
  gateProgress,
  gateScreenDue,
  gateStep,
  slowArtDelay,
} from './artGateRules';

/** A picture to fetch. */
export interface ArtPicture {
  readonly key: string;
  readonly path: string;
}

/** How often the gate looks, ms. */
const POLL_MS = 100;

/** The loading screen stands over everything the leaving scene has drawn. */
const GATE_SCREEN_DEPTH = 100000;

/** Pictures held back by the `?slowart=` test link and not yet asked for. */
let delayedPending = 0;

/** Queues the pictures not in the cache on the scene's loader and starts it; returns how many were queued. With `?slowart=<ms>` (test links only) the first of them is asked for that long late. */
export function fetchPictures(scene: Phaser.Scene, pictures: readonly ArtPicture[]): number {
  const missing = pictures.filter((p) => !scene.textures.exists(p.key));
  const delay = missing.length > 0 ? slowArtDelay(pageSearch()) : 0;
  const [held] = delay > 0 ? missing.splice(0, 1) : [];
  if (held) {
    delayedPending += 1;
    scene.time.delayedCall(delay, () => {
      delayedPending -= 1;
      if (!scene.sys.isActive() || scene.textures.exists(held.key)) return;
      scene.load.image(held.key, held.path);
      if (!scene.load.isLoading()) scene.load.start();
    });
  }
  for (const p of missing) scene.load.image(p.key, p.path);
  if (missing.length > 0 && !scene.load.isLoading()) scene.load.start();
  return missing.length + (held ? 1 : 0);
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
  const total = missing();
  let retried = false;
  let finished = false;
  let screen: LoadingScreen | undefined;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    timer.remove();
    screen?.destroy();
    then();
  };
  const timer = scene.time.addEvent({
    delay: POLL_MS,
    loop: true,
    callback: () => {
      const left = missing();
      const elapsed = performance.now() - started;
      if (!screen && left > 0 && gateScreenDue(elapsed)) {
        screen = new LoadingScreen(scene, GATE_SCREEN_DEPTH, true);
      }
      screen?.setProgress(gateProgress(total, left));
      const step = gateStep(
        left,
        elapsed,
        scene.load.isLoading() || delayedPending > 0,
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
