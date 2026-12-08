/**
 * Dev-only: open the gun reveal for any gun without buying it, from the
 * console: `__revealGun('dragon_drencher')`. Nothing is
 * saved. Loaded only when `import.meta.env.DEV`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { GUN_LADDER_DEFS } from '../entities/gun/gun.data';
import { fetchGunArt } from '../entities/gun/gunArtLoader';
import { showGrannyEntrance } from '../ui/GrannyEntrance';
import { showGunReveal, type GunRevealConfig } from '../ui/GunReveal';

export interface RevealDebugOptions {
  /** The gun the rows compare against; defaults to the one before it on the ladder. */
  readonly previousId?: string;
}

export type RevealDebug = (
  gunId: string,
  options?: RevealDebugOptions,
) => { close(): void } | undefined;

/** Builds the console helper over the running game. */
export function installRevealDebug(game: Phaser.Game): RevealDebug {
  return (gunId, options = {}) => {
    const scene = game.scene.getScenes(true)[0];
    const index = GUN_LADDER_DEFS.findIndex((g) => g.id === gunId);
    const def = GUN_LADDER_DEFS[index];
    if (!scene || !def) return undefined;
    const previous = GUN_LADDER_DEFS[Math.max(0, index - 1)] ?? def;
    // Any gun can be asked for here, so its picture may not be loaded: fetch it and open then.
    const ids = [gunId, options.previousId ?? previous.id];
    if (ids.some((id) => !scene.textures.exists(SPRITE_KEYS.gun(id)))) {
      fetchGunArt(scene, ids, () => installRevealDebug(game)(gunId, options));
      return undefined;
    }
    const owned: GunRevealConfig = {
      gunId,
      previousGunId: options.previousId ?? previous.id,
      onUse: () => undefined,
      onLater: () => undefined,
    };
    return showGunReveal(scene, owned);
  };
}

export type EntranceDebug = (grannyId: string) => { close(): void } | undefined;

/** `__showGranny('punk')`: plays a granny's entrance over the current scene. Nothing is saved. */
export function installEntranceDebug(game: Phaser.Game): EntranceDebug {
  return (grannyId) => {
    const scene = game.scene.getScenes(true)[0];
    if (!scene) return undefined;
    return showGrannyEntrance(scene, {
      grannyId,
      onLetsGo: () => undefined,
      onLater: () => undefined,
    });
  };
}
