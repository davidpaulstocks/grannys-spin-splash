/**
 * Buying and equipping the next blaster in the middle of a show (owner, 2026-12-14: "sometimes when
 * a new gun is unlocked during play it pops over the screen but then you can't equip it. You should
 * be able to equip it in that moment, then immediately feel the power"). The badge the cue leaves
 * by the coin counter is a button: a tap banks the show's haul so far, buys the blaster (the
 * one-a-show lock does not stand in the way of this one, and it locks the next), puts it in Granny's
 * hands with its own shots and rear view, and pays its coin boost from that moment.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { gunAtLevel, gunLevelIn } from '../../entities/gun/gunLevels';
import type { GunDef } from '../../entities/gun/gun.types';
import { Gun } from '../../entities/gun/Gun';
import { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import { spawnConfetti } from '../../entities/waterParticle/splashVFX';
import { saveManager } from '../../systems/SaveManager';
import { lockAfterPurchase } from '../../systems/purchaseLock';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { loadPictures } from '../../utils/onDemandArt';
import { textStyle } from '../../utils/typography';
import { BarrelRig, rigArtFor } from './rig/BarrelRig';
import { rigKindFor } from './rig/rigRules';
import { payScaledGun } from './payScale';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** How long the "power up" words stay up, ms. */
const WORDS_MS = 1300;
const FLASH_MS = 140;

/** Buys the next blaster now and puts it in hand. Returns false (and does nothing) if it cannot be bought. */
export function equipNow(kit: ShowKit, state: ShowState, gunId: string, done: () => void): boolean {
  const def = GUN_DEFS.find((g) => g.id === gunId);
  const save = saveManager.load();
  if (!def || save.unlockedGuns.includes(gunId)) return false;
  const haul = kit.pay.coins - state.bankedCoins;
  const vault = save.vault + Math.max(0, haul);
  if (GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id))?.id !== gunId || vault < def.cost) {
    return false;
  }
  state.bankedCoins = kit.pay.coins;
  const bought = lockAfterPurchase({
    ...save,
    vault: vault - def.cost,
    unlockedGuns: [...save.unlockedGuns, gunId],
    selectedGunId: gunId,
  });
  // The show is under way, so this show's end counts toward the lock.
  saveManager.save({ ...bought, purchaseLockArmed: true });
  const old = kit.pay.coinBoost;
  const next = payScaledGun(gunAtLevel(def, gunLevelIn(bought.gunLevels, gunId)));
  const scene = kit.scene;
  fetchGunArt(scene, [gunId], () => handOver(kit, next, old));
  if (scene.textures.exists(SPRITE_KEYS.gun(gunId))) handOver(kit, next, old);
  done();
  return true;
}

let handing = new Set<string>();

function handOver(kit: ShowKit, gun: GunDef, oldBoost: number): void {
  if (handing.has(gun.id)) return;
  handing.add(gun.id);
  const art = rigArtFor(gun.id, rigKindFor(gun.rarity));
  loadPictures(kit.scene, [art], () => {
    handing = new Set();
    swapIn(kit, gun);
    celebrate(kit.scene, gun, oldBoost);
  });
}

function swapIn(kit: ShowKit, gun: GunDef): void {
  const scene = kit.scene;
  const fresh = new Gun(scene, gun.id, gun.handScale);
  const cannon = new WaterCannon(scene, gun, kit.pool);
  kit.jet.drawBehind(fresh);
  const kind = rigKindFor(gun.rarity);
  if (kit.gunSprite.hasRig() && BarrelRig.ready(scene, kind, gun.id)) {
    const rig = new BarrelRig(scene, kind, gun.id);
    rig.watch(() => kit.wall.spinners.map((sp) => ({ x: sp.x, y: sp.y, r: sp.def.r * sp.scaleX })));
    fresh.useRig(rig);
    kit.fire.aimFloor = () => rig.floor();
  }
  kit.gunSprite.dropRig();
  kit.gunSprite.destroy();
  const live = kit as unknown as { gunSprite: Gun; cannon: WaterCannon; gun: GunDef };
  live.gunSprite = fresh;
  live.cannon = cannon;
  live.gun = gun;
  kit.fire.swapGun({ gunSprite: fresh, cannon, gun });
  kit.pay.setGun(gun);
}

/** A flash, confetti, and the coin multiplier jumping, so the new power is felt at once. */
function celebrate(scene: Phaser.Scene, gun: GunDef, oldBoost: number): void {
  scene.cameras.main.flash(FLASH_MS, 255, 240, 180);
  const cam = scene.cameras.main;
  const x = cam.worldView.centerX;
  const y = cam.worldView.centerY;
  spawnConfetti(
    scene,
    x,
    y,
    [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue, COLOUR.mintGreen],
    900,
  );
  const fmt = (n: number): string => `x${Math.round(n * 10) / 10}`;
  const words = scene.add
    .text(
      x,
      y,
      `${fmt(oldBoost)} > ${fmt(gun.coinBoost)}`,
      textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setDepth(900)
    .setScale(0.4);
  scene.tweens.add({ targets: words, scale: 1.2, duration: 220, ease: 'Back.easeOut' });
  scene.tweens.add({
    targets: words,
    alpha: 0,
    y: y - 60,
    delay: WORDS_MS - 400,
    duration: 400,
    onComplete: () => words.destroy(),
  });
}
