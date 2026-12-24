/**
 * The Carnival's late chunk (`lateCarnival.ts`): code first needed seconds into play (the unlock moment,
 * the splurge's sounds, the upgrade chip, the band's notch notes), fetched by a dynamic import once the
 * Carnival has drawn its first frame, so it is not part of the start-up download (`tools/budget-check.ts`
 * counts it as fetched on demand). Until it arrives, and for good if it fails, the shop's own fallback
 * holds: with no `onUnlock` the prize shows a purchase at once. One fetch a page; a scene that is gone
 * before it arrives builds nothing.
 */

import Phaser from 'phaser';

import type { ExtrasHost } from '../CarnivalExtras';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { LauncherShop } from '../shop/LauncherShop';
import type { LateParts } from './lateCarnival';

type LateModule = typeof import('./lateCarnival');

/** It is asked for at the end of the Carnival's second frame, once its first has been on screen. */
const AFTER_FRAMES = 2;

let chunk: Promise<LateModule> | null = null;
let told = false;

/** The late chunk, asked for once a page (a second scene shares the first's request). */
function fetchLate(): Promise<LateModule> {
  chunk ??= import('./lateCarnival');
  return chunk;
}

/** One scene's late parts: whether they are built, and their clean-up (safe before they arrive). */
export interface LateHandle {
  readonly built: boolean;
  destroy(): void;
}

/** Asks for the late chunk once `h.scene` has drawn its first frame and builds its parts there, unless the scene is gone by then. */
export function loadLate(
  h: ExtrasHost,
  prize: LauncherPrize | null,
  shop: LauncherShop | null,
): LateHandle {
  const scene = h.scene;
  let gone = false;
  let frames = 0;
  let parts: LateParts | null = null;
  const start = (): void => {
    if (gone || ++frames < AFTER_FRAMES) return;
    scene.events.off(Phaser.Scenes.Events.RENDER, start);
    void fetchLate().then(
      (m) => {
        if (!gone) parts = m.buildLate(h, prize, shop);
      },
      () => {
        if (told) return;
        told = true;
        console.info('[late] not loaded');
      },
    );
  };
  scene.events.on(Phaser.Scenes.Events.RENDER, start);
  return {
    get built(): boolean {
      return parts !== null;
    },
    destroy: (): void => {
      gone = true;
      scene.events.off(Phaser.Scenes.Events.RENDER, start);
      parts?.destroy();
      parts = null;
    },
  };
}
