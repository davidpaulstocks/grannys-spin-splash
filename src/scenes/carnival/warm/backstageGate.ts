/**
 * Holds the loading screen until the 3D is ready (`src/r3d/backstage.ts`): asked for as the game boots,
 * waited for by the Carnival's first scene, never longer than the cap. Without a 3D link it is nothing:
 * no code is fetched and no scene waits.
 */

import type Phaser from 'phaser';

import { backstageWaitMs } from '../../../phone1/phoneWait';
import { dressWorld } from '../../../entities/world/worldBackgrounds';
import { STILLS } from '../../../r3d/diorama/diorama.data';
import { dioramaWanted, stageShown } from '../../../r3d/diorama/dioramaFlag';
import { STILL_PLACES } from '../../../r3d/worlds/stagePlaces.data';
import { r3dAvailable, r3dWanted } from '../../../r3d/r3dFlag';
import { allPainted } from '../../../slowfight/lookHold';
import { saveManager } from '../../../systems/SaveManager';
import { launcherDef } from '../launchers/launcherDefs';
import { loadPack } from '../worlds/worldPacks';
import { launcherInPlay } from '../launchers/launcherInPlay';
import { RARITY_ORDER } from '../../../entities/gun/gun.types';

/** The kill switch: false and the 3D is made while the first seconds are played, as it was. */
export const BACKSTAGE_ON = true;
/** The longest the first scene waits for the 3D once its own pictures are in, ms. */
export const BACKSTAGE_CAP_MS = 7000;

let making: Promise<unknown> | null = null;

/** Starts on it (called as the game boots, once it is known where it opens), and on the place's own code: its gang's pack, and its stage. */
export function startBackstage(game: Phaser.Game, placeId: string): void {
  const pack = loadPack(placeId);
  if (!BACKSTAGE_ON || making || !r3dAvailable()) return;
  const stage = dioramaWanted(placeId);
  if ((!r3dWanted() && !stage) || allPainted(stage)) return;
  if (stage && STILL_PLACES.includes(placeId)) {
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
  const hands = { placeId, gun: gun && id ? { gunId: gun.id, id } : null };
  // Which bodies the first screen needs is in the place's pack; without it the place is the painted one.
  making = Promise.all([import('../../../r3d/backstage'), pack])
    .then(([m, gangIn]) => m.makeReady(game, { ...hands, stage: stage && gangIn }))
    .catch((err: unknown) => console.warn('[r3d] not ready ahead:', err));
}

/** Fetches the code of `placeId`'s stage ahead of time, where the 3D plays (nothing for the Garden; one that fails is asked for again with its pictures). Asked of the 3D's own chunk, so what the stages share stays in it. */
export function fetchStage(placeId: string): void {
  if (!r3dAvailable() || !dioramaWanted(placeId)) return;
  void import('../../../r3d/backstage').then((m) => m.fetchStageCode(placeId)).catch(() => undefined);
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
  const timer = window.setTimeout(go, backstageWaitMs(BACKSTAGE_CAP_MS));
  void making.then(go);
}
