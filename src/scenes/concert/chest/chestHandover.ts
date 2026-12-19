/**
 * The chest's blaster, shown as a slam over the next place (already built, humming and playing
 * underneath, the blaster already in Granny's hands) instead of in a beat of its own. The reward
 * was granted when the ride opened (`grantPlaceChest`): this is only the picture of it.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { view } from '../../../utils/view';
import { showChestReveal } from './ChestReveal';
import type { ChestGrant } from './busOpenChest';

/** How far above the view's bottom the slam swells out from (Granny's hands). */
const FROM_BOTTOM_PX = 200;

/** Plays the slam on `scene` when the grant was a blaster and its picture is loaded; `fast` after a press. */
export function showHandoverReveal(scene: Phaser.Scene, grant: ChestGrant, fast: boolean): void {
  const { held } = grant;
  if (held.kind !== 'blaster' || !scene.textures.exists(SPRITE_KEYS.gun(held.gunId))) return;
  showChestReveal(scene, {
    gunId: held.gunId,
    previousGunId: grant.previousGunId,
    from: { x: view.centreX, y: view.bottom - FROM_BOTTOM_PX },
    fast,
    onUse: () => undefined,
    onClosed: () => undefined,
  });
}
