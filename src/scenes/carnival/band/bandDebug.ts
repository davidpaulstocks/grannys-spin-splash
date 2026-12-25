/**
 * The Band's test read-out (`__bandDebug`, development and test-link builds only): free some singers
 * in the save (with their stars, 3 for shiny), read the cards, and open the screen over the Carnival.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { bandCards, type BandCard } from './bandRules';

/** Puts `__bandDebug` on the window; `open` is the opener (passed in, so this file imports no scene). */
export function installBandDebug(open: (scene: Phaser.Scene) => boolean): void {
  setDebugHook('__bandDebug', {
    /** Frees the first `n` singers (or the ids given) at `stars` each; returns the count freed. */
    free(which: number | readonly string[], stars = 3): number {
      const ids = typeof which === 'number' ? MAP_PLACES.slice(0, which).map((p) => p.id) : which;
      const save = saveManager.load();
      const freed: Record<string, number> = { ...save.carnivalFreed };
      for (const id of ids) freed[id] = stars;
      saveManager.save({ ...save, carnivalFreed: freed });
      return Object.keys(freed).length;
    },
    cards(): BandCard[] {
      return bandCards(saveManager.load());
    },
    open(): boolean {
      const scene = (window as unknown as { __carnivalScene?: Phaser.Scene }).__carnivalScene;
      return scene ? open(scene) : false;
    },
  });
}
