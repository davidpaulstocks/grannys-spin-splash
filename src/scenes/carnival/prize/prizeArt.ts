/**
 * The launcher prize's pictures and the swap in Granny's hands: the next launchers' art is fetched
 * behind the play (so a prize never waits on the network), and a won launcher's rig replaces the one
 * she holds as soon as its picture is in.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { BarrelRig, rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import type { ScenePieces } from '../sceneHosts';

/** Fetches, off the game's thread, the launcher and side pictures of the blasters `ids`. */
export function fetchPrizeArt(scene: Phaser.Scene, ids: readonly string[]): void {
  if (!scene.sys.isActive()) return;
  let queued = false;
  const later = (key: string, path: string): void => {
    queuePicture(scene, key, path);
    queued = true;
  };
  for (const id of ids) {
    const gun = GUN_DEFS.find((g) => g.id === id);
    if (!gun) continue;
    const rig = rigArtFor(id, rigKindFor(gun.rarity), true);
    addPictureDecoded(scene, rig.key, rig.path, () => later(rig.key, rig.path));
    const side = SPRITE_KEYS.gun(id);
    addPictureDecoded(scene, side, SPRITE_KEYS.gunPath(id), () =>
      later(side, SPRITE_KEYS.gunPath(id)),
    );
  }
  if (queued && !scene.load.isLoading()) scene.load.start();
}

/** Puts launcher `id`'s rig in Granny's hands if its picture is in; false means "try again next frame". */
export function swapRig(scene: Phaser.Scene, pieces: ScenePieces, id: string): boolean {
  const gun = GUN_DEFS.find((g) => g.id === id);
  if (!gun) return true;
  const kind = rigKindFor(gun.rarity);
  if (!BarrelRig.ready(scene, kind, id)) return false;
  pieces.rig()?.destroy();
  pieces.setRig(new BarrelRig(scene, kind, id), id);
  return true;
}
