/**
 * The launcher in Granny's hands whatever the network does: built at once when its picture is in,
 * else put in her hands the frame its picture lands (the world is built after a short wait for its
 * pictures, and a slow link used to leave a garden with no launcher at all; playtest, 2026-12-23).
 */

import Phaser from 'phaser';

import { BarrelRig, rigArtFor } from '../show/rig/BarrelRig';
import type { RigKind } from '../show/rig/rigRules';
import { queuePicture } from '../../utils/onDemandArt';

/** The rig now, or null with a watcher that calls `put` with it as soon as its picture is in (unless another rig was put first). */
export function rigWhenReady(
  scene: Phaser.Scene,
  kind: RigKind,
  gunId: string,
  current: () => BarrelRig | null,
  put: (rig: BarrelRig) => void,
): BarrelRig | null {
  if (BarrelRig.ready(scene, kind, gunId)) return new BarrelRig(scene, kind, gunId);
  const art = rigArtFor(gunId, kind, true);
  queuePicture(scene, art.key, art.path);
  if (!scene.load.isLoading()) scene.load.start();
  const watch = (): void => {
    const had = current() !== null;
    if (!had && !BarrelRig.ready(scene, kind, gunId)) return;
    scene.events.off(Phaser.Scenes.Events.UPDATE, watch);
    if (!had) put(new BarrelRig(scene, kind, gunId));
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, watch);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, watch),
  );
  return null;
}
