/**
 * The camera leans in toward a point and settles back: a zoom a few percent in with the view's centre
 * moved part of the way toward it, then out again. One at a time; never on a slow phone (the caller
 * asks `lightFx()`), and the camera is always handed back to the scene's own fit at the end, so a
 * resize mid-lean leaves nothing wrong.
 */

import type Phaser from 'phaser';

import { fitCameraToLogicalSize } from '../../../config';
import { leanScroll } from './feelRules';

export interface Lean {
  readonly zoom: number;
  readonly lean: number;
  readonly inMs: number;
  readonly outMs: number;
  /** Held at the peak this long before settling, ms. */
  readonly holdMs?: number;
}

const busy = new WeakSet<Phaser.Scene>();

/** Leans `scene`'s camera toward (x, y) by `l`; false (nothing done) while a lean is already running. */
export function zoomKick(scene: Phaser.Scene, x: number, y: number, l: Lean): boolean {
  const cam = scene.cameras?.main;
  if (!cam || busy.has(scene)) return false;
  busy.add(scene);
  const z0 = cam.zoom;
  const to = leanScroll(cam.scrollX, cam.scrollY, cam.width, cam.height, x, y, l.lean);
  const done = (): void => {
    busy.delete(scene);
    if (scene.sys.isActive() || scene.sys.isPaused()) fitCameraToLogicalSize(scene);
  };
  const from = { zoom: z0, scrollX: cam.scrollX, scrollY: cam.scrollY };
  scene.tweens.add({
    targets: cam,
    zoom: z0 * (1 + l.zoom),
    scrollX: to.x,
    scrollY: to.y,
    duration: l.inMs,
    ease: 'Quad.Out',
    onComplete: () => {
      scene.tweens.add({
        targets: cam,
        ...from,
        delay: l.holdMs ?? 0,
        duration: l.outMs,
        ease: 'Sine.InOut',
        onComplete: done,
        onStop: done,
      });
    },
    onStop: done,
  });
  return true;
}
