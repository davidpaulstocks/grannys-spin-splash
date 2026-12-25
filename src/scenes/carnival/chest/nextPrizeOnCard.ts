/**
 * The next prize, at once (docs/UPLIFT2_2026-12-25.md bet 2, step 3): on the journey card, where the next
 * villain already hangs over the next caged singer, the launcher the shop sells next is in his claws, lit,
 * over a slow turn of rays, swinging a little. One picture and one baked ray image in his container.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { rarityColour } from '../../../ui/gunRarity';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { launcherDef } from '../launchers/launcherDefs';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../prize/prizeArt';
import { LADDER } from '../shop/launcherEconomy';
import { nextPictureKey } from '../shop/nextPicture';
import { shopNextLauncher } from '../shop/shopNext';
import { CHEST_ON } from './chest.data';

/** The prize's height and where it hangs, as shares of the villain's height (from his middle). */
const PRIZE = { share: 0.62, x: 0.5, y: 0.3, swing: 0.12, swingMs: 700 } as const;

/** Puts the next prize in the villain's claws in `box` (his container), `vh` his height. */
export function addNextPrize(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  vh: number,
): void {
  if (!CHEST_ON) return;
  const id = shopNextLauncher(saveManager.load().unlockedGuns, LADDER);
  if (!id) return;
  const def = launcherDef(id);
  const colour = def ? rarityColour(def.rarity) : COLOUR.sunnyGold;
  bakeLauncherRays(scene);
  const x = vh * PRIZE.x;
  const y = vh * PRIZE.y;
  const rays = scene.add
    .image(x, y, LAUNCHER_RAYS)
    .setTint(colour === COLOUR.softSlate ? COLOUR.sunnyGold : colour)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0.9)
    .setScale((BAKED_SCALE * vh * 1.3) / 440);
  const pic = scene.add.image(x, y, nextPictureKey(scene, id));
  pic.setScale((vh * PRIZE.share) / Math.max(1, pic.width, pic.height)).setRotation(-0.35);
  box.add([rays, pic]);
  scene.tweens.add({ targets: rays, rotation: Math.PI * 2, duration: 6000, repeat: -1 });
  scene.tweens.add({
    targets: pic,
    rotation: -0.35 + PRIZE.swing,
    duration: PRIZE.swingMs,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
}
