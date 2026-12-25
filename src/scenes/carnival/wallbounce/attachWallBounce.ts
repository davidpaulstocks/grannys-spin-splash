/** Hooks side-wall bounces into a Carnival scene (one line in `CarnivalExtras`): the bounce's spark, ping and teaching trail, removed again at shutdown. */

import type Phaser from 'phaser';

import { wallHooks } from './wallFlight';
import { resetWallTeach, WallBounceFx } from './WallBounceFx';
import { WALL_BOUNCE_ON } from './wallBounce.data';

export function attachWallBounce(
  scene: Phaser.Scene,
  muzzle: () => { x: number; y: number },
): void {
  if (!WALL_BOUNCE_ON) return;
  const fx = new WallBounceFx(scene, muzzle);
  const tick = (): void => fx.update();
  wallHooks.bounced = (b, side) => fx.bounced(b, side);
  scene.events.on('update', tick);
  // Test builds: `__wallBounce.reteach()` lets the first-bounce trail show again.
  if (import.meta.env.DEV)
    (window as unknown as { __wallBounce?: object }).__wallBounce = { reteach: resetWallTeach };
  scene.events.once('shutdown', () => {
    scene.events.off('update', tick);
    wallHooks.bounced = null;
    fx.destroy();
  });
}
