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
import { addRewardPicture } from '../../ui/RewardParts';
import { drawBoltIcon } from '../../ui/icons';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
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
const POWER = { w: 660, h: 120, barW: 250, lift: 150 } as const;
const BAR_H = 36;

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
  const old = GUN_DEFS.find((g) => g.id === save.selectedGunId)?.powerRating ?? 0;
  const next = payScaledGun(gunAtLevel(def, gunLevelIn(bought.gunLevels, gunId)));
  const scene = kit.scene;
  fetchGunArt(scene, [gunId], () => handOver(kit, next, old));
  if (scene.textures.exists(SPRITE_KEYS.gun(gunId))) handOver(kit, next, old);
  done();
  return true;
}

let handing = new Set<string>();

function handOver(kit: ShowKit, gun: GunDef, oldPower: number): void {
  if (handing.has(gun.id)) return;
  handing.add(gun.id);
  const art = rigArtFor(gun.id, rigKindFor(gun.rarity));
  loadPictures(kit.scene, [art], () => {
    handing = new Set();
    swapIn(kit, gun);
    celebrate(kit.scene, gun, oldPower, nextGun());
  });
}

function nextGun(): GunDef | null {
  const owned = saveManager.load().unlockedGuns;
  return GUN_DEFS.find((g) => !owned.includes(g.id)) ?? null;
}

/** The parts of a kit a blaster swap touches (the Show's and the Concert's both have them). */
export type EquipKit = Pick<
  ShowKit,
  'scene' | 'pool' | 'jet' | 'gunSprite' | 'fire' | 'cannon' | 'pay'
>;

/** Puts `gun` in Granny's hands: its picture, rear view, shots and coin boost, from this moment. */
export function swapIn(kit: EquipKit, gun: GunDef): void {
  const scene = kit.scene;
  const fresh = new Gun(scene, gun.id, gun.handScale);
  const cannon = new WaterCannon(scene, gun, kit.pool);
  kit.jet.drawBehind(fresh);
  const kind = rigKindFor(gun.rarity);
  if (kit.gunSprite.hasRig() && BarrelRig.ready(scene, kind, gun.id)) {
    const rig = new BarrelRig(scene, kind, gun.id);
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

/** The power bar: the old blaster's power fills up to the new one's, and the next blaster hangs at the bar's end, so the next prize is in sight. No words, no sums. */
function celebrate(scene: Phaser.Scene, gun: GunDef, oldPower: number, next: GunDef | null): void {
  scene.cameras.main.flash(FLASH_MS, 255, 240, 180);
  const cam = scene.cameras.main;
  const x = cam.worldView.centerX;
  const y = cam.worldView.centerY - POWER.lift;
  spawnConfetti(
    scene,
    x,
    y,
    [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue, COLOUR.mintGreen],
    900,
  );
  const max = Math.max(gun.powerRating, next?.powerRating ?? gun.powerRating * 1.5) * 1.05;
  const box = scene.add.container(x, y).setDepth(900).setScale(0.5).setAlpha(0);
  const panel = scene.add.graphics();
  panel
    .fillStyle(COLOUR.cloud, 1)
    .fillRoundedRect(-POWER.w / 2, -POWER.h / 2, POWER.w, POWER.h, 28);
  panel
    .lineStyle(6, COLOUR.ink, 1)
    .strokeRoundedRect(-POWER.w / 2, -POWER.h / 2, POWER.w, POWER.h, 28);
  // The new blaster itself stands at the bar's start, so it is plain what the bar is for.
  const mine = addRewardPicture(scene, -POWER.w / 2 + 80, 0, 130, 84, { kind: 'gun', id: gun.id });
  const bolt = scene.add.graphics({ x: -POWER.w / 2 + 178, y: 0 });
  drawBoltIcon(bolt, 56, COLOUR.ink);
  const bolt2 = scene.add.graphics({ x: -POWER.w / 2 + 178, y: 0 });
  drawBoltIcon(bolt2, 48, COLOUR.sunnyGold);
  const barX = -POWER.w / 2 + 215;
  const track = scene.add.graphics();
  track
    .fillStyle(COLOUR.softSlate, 0.35)
    .fillRoundedRect(barX, -BAR_H / 2, POWER.barW, BAR_H, BAR_H / 2);
  const fill = scene.add.graphics();
  const draw = (share: number): void => {
    fill.clear();
    const w = Math.max(BAR_H, POWER.barW * Math.min(1, share));
    fill.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(barX, -BAR_H / 2, w, BAR_H, BAR_H / 2);
    fill
      .fillStyle(COLOUR.cloud, 0.55)
      .fillRoundedRect(barX + 8, -BAR_H / 2 + 5, Math.max(0, w - 16), 7, 3);
  };
  const number = scene.add
    .text(
      POWER.w / 2 - 64,
      0,
      formatCount(Math.round(oldPower)),
      textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
    )
    .setOrigin(0.5);
  box.add([panel, track, fill, bolt, bolt2, number]);
  if (mine) box.add(mine);
  if (next) {
    const goal = addRewardPicture(scene, barX + POWER.barW - 10, -POWER.h / 2 - 34, 96, 62, {
      kind: 'gun',
      id: next.id,
    });
    if (goal) {
      box.add(goal);
      scene.tweens.add({ targets: goal, y: goal.y - 8, duration: 450, yoyo: true, repeat: -1 });
    }
  }
  draw(oldPower / max);
  scene.tweens.add({ targets: box, alpha: 1, scale: 1, duration: 200, ease: 'Back.easeOut' });
  const run = { p: 0 };
  scene.tweens.add({
    targets: run,
    p: 1,
    delay: 250,
    duration: 650,
    ease: 'Cubic.easeOut',
    onUpdate: () => {
      const power = oldPower + (gun.powerRating - oldPower) * run.p;
      draw(power / max);
      number.setText(formatCount(Math.round(power)));
    },
    onComplete: () => {
      scene.tweens.add({ targets: [number, bolt2], scale: 1.35, duration: 120, yoyo: true });
      scene.cameras.main.shake(90, 0.004);
    },
  });
  scene.tweens.add({
    targets: box,
    alpha: 0,
    y: y - 50,
    delay: WORDS_MS + 900,
    duration: 400,
    onComplete: () => box.destroy(),
  });
}
