/**
 * Fetches the pictures that stand for launchers on a screen (art/showcase.ts): a new card or hero
 * picture for a launcher whose new art is in, today's side picture (with its nozzle point, as
 * `fetchGunArt` always did) for every other, all on one load. `onArrived` runs once they are in, only if something had
 * to be fetched and the scene is still up, so a screen can redraw from it without looping.
 */

import Phaser from 'phaser';

import { queueGunArt } from '../../../../entities/gun/gunArtLoader';
import { loaderHasPicture } from '../../../../utils/decodeAhead';
import { artIdOf } from '../catalogRules';
import { sideKey } from '../launcherDefs';
import { newArtCard } from './newArtRules';
import { showcaseToFetch } from './showcase';

type LoaderSets = Parameters<typeof loaderHasPicture>[0];

/** New pictures already asked for this game: never asked twice, so a picture that fails cannot loop a screen's redraw. */
const asked = new Set<string>();

/** Fetches what launchers `ids` show (`big`: their hero pictures) that is not loaded yet. */
export function fetchShowcase(
  scene: Phaser.Scene,
  ids: readonly string[],
  big: boolean,
  onArrived?: () => void,
): void {
  const has = (key: string): boolean => scene.textures.exists(key);
  const sides: string[] = [];
  let queued = 0;
  for (const id of ids) {
    const want = showcaseToFetch(id, has, big);
    if (want) {
      if (asked.has(want.key)) continue;
      asked.add(want.key);
      if (!loaderHasPicture(scene.load as unknown as LoaderSets, want.key))
        scene.load.image(want.key, want.path);
      queued++;
    } else if (!newArtCard(id) && !has(sideKey(id))) sides.push(artIdOf(id));
  }
  queued += queueGunArt(scene, sides);
  if (queued === 0) return;
  if (onArrived)
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (scene.sys.isActive()) onArrived();
    });
  if (!scene.load.isLoading()) scene.load.start();
}
