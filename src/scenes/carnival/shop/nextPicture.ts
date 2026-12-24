/**
 * The picture the gold bar's ring and the big buy card show for the next launcher, never blank (the
 * owner on his phone, 2026-12-24: "this white ring that doesn't feature the actual gun icon"). Nothing
 * used to fetch the next launcher's card for the ring: only the prize fetched ahead, once a world and
 * after a show, so a launcher reached any other way (a purchase with no show, a jump of several rungs,
 * a late chunk) left the ring as an empty white disc. Now the picture it wants is fetched the first frame
 * it is wanted, and until it is in a baked stand-in (a water blaster drawn once in code) is shown.
 * The choice is pure (`nextPictureRules.ts`).
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { queueGunArt } from '../../../entities/gun/gunArtLoader';
import { loaderHasPicture } from '../../../utils/decodeAhead';
import { showcaseToFetch } from '../launchers/art/showcase';
import { artIdOf } from '../launchers/catalogRules';
import { FALLBACK_LAUNCHER, pictureChoice } from './nextPictureRules';

const HALF_W = 60;
const HALF_H = 40;

/** Ids already asked for in this scene's life (fetched once; a picture that fails keeps the stand-in). */
const asked = new WeakMap<Phaser.Scene, Set<string>>();

/** The key to show for launcher `id` now: its own picture, or the stand-in while its own is fetched. */
export function nextPictureKey(scene: Phaser.Scene, id: string): string {
  const has = (k: string): boolean => scene.textures.exists(k);
  const c = pictureChoice(id, has);
  if (c.fetch) {
    const set = asked.get(scene) ?? new Set<string>();
    asked.set(scene, set);
    if (!set.has(id)) {
      set.add(id);
      fetch(scene, id, has);
    }
  }
  if (c.standIn) bakeFallback(scene);
  return c.key;
}

/** Queues launcher `id`'s own picture on this scene's loader (its new card, else its side picture). */
function fetch(scene: Phaser.Scene, id: string, has: (k: string) => boolean): void {
  const want = showcaseToFetch(id, has);
  const sets = scene.load as unknown as Parameters<typeof loaderHasPicture>[0];
  let queued = 0;
  if (want && !loaderHasPicture(sets, want.key)) {
    scene.load.image(want.key, want.path);
    queued = 1;
  } else if (!want) queued = queueGunArt(scene, [artIdOf(id)]);
  if (queued > 0 && !scene.load.isLoading()) scene.load.start();
}

/** A plain water blaster, drawn once: tank, body, barrel and handle, in Water Blue on an Ink outline. */
function bakeFallback(scene: Phaser.Scene): void {
  if (scene.textures.exists(FALLBACK_LAUNCHER)) return;
  bakeGraphicsRect(scene, FALLBACK_LAUNCHER, HALF_W, HALF_H, (g) => {
    const shape = (pad: number, colour: number): void => {
      g.fillStyle(colour, 1);
      g.fillRoundedRect(-44 - pad, -12 - pad, 76 + 2 * pad, 26 + 2 * pad, 12 + pad);
      g.fillRoundedRect(28 - pad, -6 - pad, 26 + 2 * pad, 12 + 2 * pad, 5 + pad);
      g.fillCircle(-14, -22, 14 + pad);
      g.fillRoundedRect(-30 - pad, 8 - pad, 16 + 2 * pad, 28 + 2 * pad, 6 + pad);
    };
    shape(3, COLOUR.ink);
    shape(0, COLOUR.waterBlue);
    g.fillStyle(COLOUR.cloud, 0.55).fillRoundedRect(-38, -8, 54, 5, 2);
  });
}
