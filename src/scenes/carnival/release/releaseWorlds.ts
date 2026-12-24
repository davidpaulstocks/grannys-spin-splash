/**
 * Lets go of other worlds' pictures once a world is built (`releaseRules.ts` says which). Runs a moment
 * after the build, never in the build's own frame, and skips any picture still shown by something on
 * screen in any running scene, so nothing in view loses its texture.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { saveManager } from '../../../systems/SaveManager';
import { LAUNCHER_DEFS, launcherDef } from '../launchers/launcherDefs';
import { keptPlaces, keysToRelease } from './releaseRules';
import { worldKeys } from './worldKeys';

/** How long after a world is built its predecessors' pictures are let go, ms. */
export const RELEASE_AFTER_MS = 1500;

/** The texture keys shown by anything on the display lists of the running scenes. */
function keysInUse(game: Phaser.Game): Set<string> {
  const used = new Set<string>();
  const walk = (list: readonly Phaser.GameObjects.GameObject[]): void => {
    for (const o of list) {
      const key = (o as unknown as { texture?: { key?: string } }).texture?.key;
      if (key) used.add(key);
      const kids = (o as unknown as { list?: Phaser.GameObjects.GameObject[] }).list;
      if (Array.isArray(kids)) walk(kids);
    }
  };
  for (const s of game.scene.getScenes(true)) walk(s.children.list);
  return used;
}

/** Schedules the release for the world `scene` (`placeId`) has just built. */
export function releaseOtherWorlds(scene: Phaser.Scene, placeId: string): void {
  scene.time.delayedCall(RELEASE_AFTER_MS, () => {
    if (!scene.sys.isActive()) return;
    const gun = launcherDef(saveManager.load().selectedGunId) ?? LAUNCHER_DEFS[0];
    if (!gun) return;
    const order = MAP_PLACES.map((p) => p.id);
    const kept = keptPlaces(order, placeId);
    const wanted = new Set<string>();
    for (const p of kept) for (const k of worldKeys(p, gun)) wanted.add(k);
    const others: string[] = [];
    for (const p of order) if (!kept.has(p)) others.push(...worldKeys(p, gun));
    const used = keysInUse(scene.game);
    const gone = keysToRelease(others, wanted, (k) => scene.textures.exists(k) && !used.has(k));
    for (const k of gone) scene.textures.remove(k);
    if (gone.length > 0) console.info(`[release] ${gone.length} pictures of other worlds`);
  });
}
