/**
 * Putting a gift in Granny's hands (the pattern of the Show's `PlayEquip`): the blaster is saved as
 * owned and chosen, its picture and rear view are fetched if they are not in, the event tells the
 * hose, and the barrel rig is swapped as soon as its picture is there.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../../../entities/gun/gunArtLoader';
import type { GunDef } from '../../../entities/gun/gun.types';
import { saveManager } from '../../../systems/SaveManager';
import { loadPictures } from '../../../utils/onDemandArt';
import { BarrelRig, rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import type { RestoreContext } from '../restore.types';
import { withOwned } from './giftRules';

/** The rear view of `gun`'s own, or null when its picture is not in yet. */
function rigNow(scene: Phaser.Scene, gun: GunDef): BarrelRig | null {
  const kind = rigKindFor(gun.rarity);
  return BarrelRig.ready(scene, kind, gun.id) ? new BarrelRig(scene, kind, gun.id) : null;
}

/** Saves `gun` as owned and chosen (the coin bank is untouched: a gift costs nothing). */
export function saveGift(gun: GunDef): void {
  const save = saveManager.load();
  saveManager.save({
    ...save,
    unlockedGuns: withOwned(save.unlockedGuns, gun.id),
    selectedGunId: gun.id,
  });
}

/** Fetches `gun`'s picture and its rear view (for the stand's next sketch: so a gift is in hand the moment it opens). */
export function prefetchBlaster(scene: Phaser.Scene, gun: GunDef): void {
  fetchGunArt(scene, [gun.id]);
  loadPictures(scene, [rigArtFor(gun.id, rigKindFor(gun.rarity))], () => undefined);
}

/** Puts `gun` in hand: saved, announced on the bus, the rear view swapped when its picture is in. */
export function equipGift(ctx: RestoreContext, gun: GunDef): void {
  saveGift(gun);
  ctx.bus.emit('blaster', { gun });
  const scene = ctx.scene;
  const swap = (): void => {
    if (ctx.run.blaster.id !== gun.id || !scene.sys.isActive()) return;
    const fresh = rigNow(scene, gun);
    if (!fresh) return;
    ctx.rigSlot.rig?.destroy();
    ctx.rigSlot.rig = fresh;
  };
  fetchGunArt(scene, [gun.id], swap);
  loadPictures(scene, [rigArtFor(gun.id, rigKindFor(gun.rarity))], swap);
}
