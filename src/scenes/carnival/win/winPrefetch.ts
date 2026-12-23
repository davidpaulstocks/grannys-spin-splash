/**
 * The moment's pictures are fetched behind the play, a few seconds into a world, and decoded off the
 * game's thread: the hop's map card (colour and pencil), the bus, the next singer and its villain,
 * and the singers the band row shows as shadows. The next world's own pictures are queued too, so
 * the change of world finds everything in and is a single frame. The small shapes are baked here as well.
 */

import type Phaser from 'phaser';

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { preloadWorldThumb } from '../../../entities/world/worldBackgrounds';
import { saveManager } from '../../../systems/SaveManager';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { bakeBlots } from '../../show/blotArt';
import { queueCarnivalArt } from '../carnivalLoad';
import { bakeFreedArt } from '../freed/freedArt';
import { prizeOn } from '../verb/verbArms';
import { journeyIndex } from './journeyRules';
import { BAND, WIN_PREFETCH_MS } from './win.data';
import { bakeWinArt } from './winArt';
import {
  BUS_PICTURE,
  journeyPicture,
  pencilPicture,
  placeAt,
  sadPicture,
  singerPicture,
  villainPicture,
  type Picture,
} from './winKeys';

/** Launchers that may be won before the next world opens (one a padlock). */
const PRIZES_AHEAD = 3;

/** The pictures the moment at the end of `placeId` draws that the world itself does not load. */
export function winPictures(placeId: string): Picture[] {
  const i = journeyIndex(placeId);
  if (i < 0) return [];
  const out: Picture[] = [];
  const next = placeAt(i + 1);
  if (next) {
    out.push(
      journeyPicture(i),
      pencilPicture(i),
      BUS_PICTURE,
      singerPicture(next),
      sadPicture(next),
    );
    const villain = villainPicture(next);
    if (villain) out.push(villain);
  }
  for (let n = Math.max(0, i - BAND.lead); n <= i + BAND.portraitSlots; n++) {
    const id = placeAt(n);
    if (id && id !== placeId) out.push(singerPicture(id));
  }
  return out.filter((p, n) => out.findIndex((q) => q.key === p.key) === n);
}

/** Schedules the fetch for the world `scene` has just built. */
export function prefetchWinArt(scene: Phaser.Scene, placeId: string): void {
  scene.time.delayedCall(WIN_PREFETCH_MS, () => {
    if (!scene.sys.isActive()) return;
    bakeWinArt(scene);
    bakeFreedArt(scene);
    bakeBlots(scene);
    let queued = false;
    for (const p of winPictures(placeId))
      addPictureDecoded(scene, p.key, p.path, () => {
        queuePicture(scene, p.key, p.path);
        if (!scene.load.isLoading()) scene.load.start();
      });
    // The next world's own pictures (its villain's poses, its swoopers), so its art gate has nothing to wait for.
    const next = placeAt(journeyIndex(placeId) + 1);
    const gun = GUN_DEFS.find((g) => g.id === saveManager.load().selectedGunId) ?? GUN_DEFS[0];
    if (next && gun) {
      const before = scene.load.list.size;
      queueCarnivalArt(scene, next, gun);
      // With launchers won at the padlocks the next world opens with one not yet in hand: its pictures too.
      const owned = saveManager.load().unlockedGuns;
      const coming = prizeOn()
        ? GUN_DEFS.filter((g) => !owned.includes(g.id)).slice(0, PRIZES_AHEAD)
        : [];
      for (const g of coming) queueCarnivalArt(scene, next, g);
      // The one thing the next world's own gate would still ask for: the small picture of the world after it.
      preloadWorldThumb(scene, placeAt(journeyIndex(placeId) + 2));
      queued = scene.load.list.size > before;
    }
    if (queued && !scene.load.isLoading()) scene.load.start();
  });
}
