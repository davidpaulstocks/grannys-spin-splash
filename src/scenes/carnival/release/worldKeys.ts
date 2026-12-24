/**
 * The texture keys a world's loaders ask for, found by running them against a stand-in scene that only
 * writes down what it is asked to load (nothing is fetched). Used by `releaseWorlds.ts`.
 */

import type Phaser from 'phaser';

import type { GunDef } from '../../../entities/gun/gun.types';
import { queueCarnivalArt } from '../carnivalLoad';
import { winPictures } from '../win/winPrefetch';

/** A scene that records each `load.image` key and answers that nothing is loaded yet. */
function recorder(keys: Set<string>): Phaser.Scene {
  const load = {
    image: (key: string | { key: string }) => keys.add(typeof key === 'string' ? key : key.key),
    json: () => undefined,
    once: () => undefined,
    on: () => undefined,
    start: () => undefined,
    isLoading: () => true,
    list: { size: 0 },
  };
  const textures = { exists: () => false };
  return { load, textures, sys: { isActive: () => false } } as unknown as Phaser.Scene;
}

/** Every picture `placeId`'s world asks for with `gun` in hand, its backdrop both ways up and its journey card. */
export function worldKeys(placeId: string, gun: GunDef): Set<string> {
  const keys = new Set<string>();
  try {
    queueCarnivalArt(recorder(keys), placeId, gun);
  } catch {
    // A loader that wants more of a scene than the stand-in has: what was written down so far still counts.
  }
  keys.add(`world_${placeId}_bg`);
  keys.add(`world_${placeId}_bg_tall`);
  for (const p of winPictures(placeId)) if (!p.key.startsWith('carn_leader_')) keys.add(p.key);
  return keys;
}
