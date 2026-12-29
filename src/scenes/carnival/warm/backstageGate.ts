/**
 * Holds the loading screen until the 3D is ready (`src/r3d/backstage.ts`): asked for as the game boots,
 * waited for by the Carnival's first scene, never longer than the cap. Without a 3D link it is nothing:
 * no code is fetched and no scene waits.
 */

import type Phaser from 'phaser';

import { dressWorld } from '../../../entities/world/worldBackgrounds';
import { DIORAMA_PLACE, STILLS } from '../../../r3d/diorama/diorama.data';
import { dioramaWanted, stageShown } from '../../../r3d/diorama/dioramaFlag';
import { R3D_ON, r3dWanted } from '../../../r3d/r3dFlag';
import { saveManager } from '../../../systems/SaveManager';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { launcherDef } from '../launchers/launcherDefs';
import { launcherInPlay } from '../launchers/launcherInPlay';
import { RARITY_ORDER } from '../../../entities/gun/gun.types';

/** The kill switch: false and the 3D is made while the first seconds are played, as it was. */
export const BACKSTAGE_ON = true;
/** The longest the first scene waits for the 3D once its own pictures are in, ms. */
export const BACKSTAGE_CAP_MS = 7000;

let making: Promise<unknown> | null = null;

/** Starts on it (called as the game boots, once it is known where it opens). */
export function startBackstage(game: Phaser.Game, placeId: string): void {
  if (!BACKSTAGE_ON || making || !(R3D_ON || TEST_LINKS_ENABLED)) return;
  const stage = dioramaWanted(placeId);
  if (!r3dWanted() && !stage) return;
  // Only the Garden has a still of its stage; a place with a stage of its own keeps its painting until the stage is up.
  if (stage && placeId === DIORAMA_PLACE) {
    dressWorld(placeId, STILLS.wide, STILLS.tall);
    stageShown.still = true;
  }
  const gun = launcherDef(saveManager.load().selectedGunId) ?? launcherDef('shark_soaker');
  const id =
    gun &&
    launcherInPlay({
      id: gun.id,
      rarityRank: RARITY_ORDER.indexOf(gun.rarity),
      powerRating: gun.powerRating,
    }).id;
  const wanted = { placeId, gun: gun && id ? { gunId: gun.id, id } : null, stage };
  making = import('../../../r3d/backstage')
    .then((m) => m.makeReady(game, wanted))
    .catch((err: unknown) => console.warn('[r3d] not ready ahead:', err));
}

/** Settles when nothing is being made any more (at once when nothing was asked for). */
export const backstageDone = (): Promise<unknown> => making ?? Promise.resolve();

/** Calls `then` once the 3D is ready or the cap has passed (at once when none is being made). */
export function whenBackstage(scene: Phaser.Scene, then: () => void): void {
  if (!making) return then();
  let went = false;
  const go = (): void => {
    if (went) return;
    went = true;
    window.clearTimeout(timer);
    if (scene.sys.isActive()) then();
  };
  const timer = window.setTimeout(go, BACKSTAGE_CAP_MS);
  void making.then(go);
}
