/**
 * Buying a blaster or a helper level in the Concert, from the bank. A blaster is bought, equipped
 * and shown with the slam flourish (under a second, taking no input) while the band plays on; a helper level is saved and the throw
 * speed follows. Seats are bought in `concertBand.ts`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import type { GunDef } from '../../entities/gun/gun.types';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { gunAtLevel, gunLevelIn } from '../../entities/gun/gunLevels';
import { loadPictures } from '../../utils/onDemandArt';
import type { SaveData } from '../../types/save';
import { rigArtFor } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { swapIn, type EquipKit } from '../show/PlayEquip';
import type { BankStore, ConcertBank } from './ConcertBank';
import { slamBlaster } from './BlasterSlam';
import { nextBlasterOf } from './buyOffers';
import type { ConcertEconomy } from './concertEconomy.types';
import { levelUpHelpers } from './concertState';

/** What a purchase needs. */
export interface PurchaseContext {
  readonly kit: EquipKit;
  readonly bank: ConcertBank;
  readonly store: BankStore;
  readonly economy: ConcertEconomy;
  readonly placeId: string;
}

/** `gun` as the Concert pays with it: its coin boost scaled for the place, as the scene's own blaster is. */
function scaledFor(c: PurchaseContext, gun: GunDef, save: SaveData): GunDef {
  const levelled = gunAtLevel(gun, gunLevelIn(save.gunLevels, gun.id));
  return { ...levelled, coinBoost: levelled.coinBoost * c.economy.incomeScale(c.placeId) };
}

/** Puts the blaster in hand once its pictures (the blaster's and the rear view's) are in. */
function equipWhenReady(c: PurchaseContext, gun: GunDef): void {
  const scene: Phaser.Scene = c.kit.scene;
  const art = rigArtFor(gun.id, rigKindFor(gun.rarity));
  const go = (): void => loadPictures(scene, [art], () => swapIn(c.kit, gun));
  fetchGunArt(scene, [gun.id], go);
  if (scene.textures.exists(SPRITE_KEYS.gun(gun.id))) go();
}

/** A window turned restarts the scene with its launch data: the launch's blaster must not outrank the one bought since. */
function forgetLaunchBlaster(scene: Phaser.Scene): void {
  const data = scene.scene.settings.data as Record<string, unknown> | undefined;
  if (data && 'gunId' in data) scene.scene.settings.data = { ...data, gunId: undefined };
}

/** Buys the next blaster up the ladder: paid, saved, shown and equipped. True when bought. */
export function buyBlaster(c: PurchaseContext): boolean {
  const save = c.store.load();
  const next = nextBlasterOf(save);
  const def = next ? GUN_DEFS.find((g) => g.id === next.gunId) : undefined;
  if (!next || !def || !c.bank.spend(c.economy.blasterPrice(next.rung))) return false;
  const bought = c.store.load();
  c.store.save({
    ...bought,
    unlockedGuns: [...bought.unlockedGuns, def.id],
    selectedGunId: def.id,
  });
  c.bank.refresh();
  forgetLaunchBlaster(c.kit.scene);
  const gun = scaledFor(c, def, c.store.load());
  // In Granny's hands at once; the slam is only a flourish on top, and play never stops.
  equipWhenReady(c, gun);
  slamBlaster(c.kit.scene, def);
  return true;
}

/** Buys the next helper level: paid and saved (the helpers' throw speed reads the saved level). True when bought. */
export function buyHelper(c: PurchaseContext): boolean {
  const level = c.store.load().concertHelperLevel ?? 0;
  if (!c.bank.spend(c.economy.helperPrice(c.placeId, level))) return false;
  c.store.save(levelUpHelpers(c.store.load()));
  c.bank.refresh();
  return true;
}
