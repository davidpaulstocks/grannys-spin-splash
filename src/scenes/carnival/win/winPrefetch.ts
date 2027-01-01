/**
 * The moment's pictures are fetched behind the play, a few seconds into a world, and decoded off the
 * game's thread: the hop's map card (colour and pencil), the bus, and the next singer and its villain.
 * The next world's own pictures are queued too, so the change of world finds everything in and is a
 * single frame. The small shapes are baked here as well.
 */

import type Phaser from 'phaser';

import { preloadWorldThumb } from '../../../entities/world/worldBackgrounds';
import { saveManager } from '../../../systems/SaveManager';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { bakeBlots } from '../../show/blotArt';
import { queueCarnivalArt } from '../carnivalLoad';
import { bakeFreedArt } from '../freed/freedArt';
import { prizeOn } from '../verb/verbArms';
import { journeyIndex } from './journeyRules';
import { nextPlaceId } from '../freed/freedRules';
import { wheelOn } from '../wheel/wheelArm';
import { keptChoice } from '../wheel/wheelState';
import { ALL_WORLDS } from '../wheel/chooser';
import { queueThumbs, queueWheelArt } from '../wheel/wheelArt';
import { WHEEL_CARD_ART } from '../wheel/wheel.data';
import { fetchJet } from '../wheel/jetArt';
import { queueFlightPanels } from '../wheel/flyPanels';
import { upliftOn } from '../wheel/wheelUplift';
import { view } from '../../../utils/view';
import { JET_PREFETCH_MS, WIN_PREFETCH_MS } from './win.data';
import { bakeWinArt } from './winArt';
import { runWarm } from '../warm/warmRun';
import { prefetchNextStage } from './winCurtain';
import {
  JET_PICTURE,
  journeyPicture,
  pencilPicture,
  placeAt,
  sadPicture,
  singerPicture,
  villainPicture,
  type Picture,
} from './winKeys';
import { LAUNCHER_DEFS, launcherDef } from '../launchers/launcherDefs';
import '../reward/reveal/startRevealPart';
import { loadPack } from '../worlds/worldPacks';

/**
 * Launchers whose pictures are fetched ahead for the next world: the first one only (it may be in hand
 * as the world opens). The prize fetches its own ahead a few seconds into a world (`LauncherPrize`), so
 * three here only held two more launchers' pictures on a phone's graphics chip a world early.
 */
const PRIZES_AHEAD = 1;

/** The pictures the moment at the end of `placeId` draws that the world itself does not load. */
export function winPictures(placeId: string): Picture[] {
  const i = journeyIndex(placeId);
  if (i < 0) return [];
  // Under the wheel the next world is the one it chose (kept in the save; this only reads it, since it is asked for every place), and no map card is drawn.
  const next = wheelOn() ? (keptChoice(placeId)?.id ?? '') : placeAt(i + 1);
  if (!next) return [];
  if (wheelOn()) {
    const ahead: Picture[] = [singerPicture(next), sadPicture(next)];
    const v = villainPicture(next);
    if (v) ahead.push(v);
    return ahead;
  }
  const out: Picture[] = [
    journeyPicture(i),
    pencilPicture(i),
    JET_PICTURE,
    singerPicture(next),
    sadPicture(next),
  ];
  const villain = villainPicture(next);
  if (villain) out.push(villain);
  return out;
}

/** Schedules the fetch for the world `scene` has just built. */
export function prefetchWinArt(scene: Phaser.Scene, placeId: string): void {
  // The jet goes ahead of the rest: it is the first thing the map shows, and it has no stand-in.
  if (wheelOn())
    scene.time.delayedCall(JET_PREFETCH_MS, () => {
      if (scene.sys.isActive()) fetchJet(scene);
    });
  scene.time.delayedCall(WIN_PREFETCH_MS, () => {
    if (!scene.sys.isActive()) return;
    const next = wheelOn() ? nextPlaceId(placeId) : placeAt(journeyIndex(placeId) + 1);
    // A bake a frame (the three together were one 32 ms frame mid-wave on a phone slowed four times).
    runWarm(scene, [
      { name: 'win art', run: () => bakeWinArt(scene) },
      { name: 'freed art', run: () => bakeFreedArt(scene) },
      { name: 'blots', run: () => bakeBlots(scene) },
    ]);
    fetchAhead(scene, placeId);
    // The next world's own pictures: which they are is in its pack (asked for earlier in the world; here again if that failed).
    if (next)
      void loadPack(next).then(() => {
        if (scene.sys.isActive()) prefetchNextStage(scene, next);
      });
  });
}

/** Everything the flight and the next world's first frame draw that is not in yet: a few seconds into a world, and once more as its villain comes (`fastworlds/`), so a fetch that failed is tried again while he is fought. */
export function fetchAhead(scene: Phaser.Scene, placeId: string): void {
  const next = wheelOn() ? nextPlaceId(placeId) : placeAt(journeyIndex(placeId) + 1);
  // The wheel's pictures: every world's small one (the ring, and the board the jet flies over).
  if (wheelOn()) {
    queueThumbs(scene, ALL_WORLDS);
    queueWheelArt(scene, WHEEL_CARD_ART);
    // The uplifted wheel flies the jet over the painted map to the world it landed on: those panels, a while before they show.
    const landed = keptChoice(placeId)?.id;
    if (upliftOn() && landed) queueFlightPanels(scene, placeId, landed, view.width, view.height);
    if (!scene.load.isLoading()) scene.load.start();
  }
  for (const p of winPictures(placeId))
    addPictureDecoded(scene, p.key, p.path, () => {
      queuePicture(scene, p.key, p.path);
      if (!scene.load.isLoading()) scene.load.start();
    });
  if (next)
    void loadPack(next).then(() => {
      if (scene.sys.isActive()) queueNextWorld(scene, placeId, next);
    });
}

/** Queues the next world's own pictures (its villain's poses, its swoopers), so its art gate has nothing to wait for. */
function queueNextWorld(scene: Phaser.Scene, placeId: string, next: string): void {
  const gun = launcherDef(saveManager.load().selectedGunId) ?? LAUNCHER_DEFS[0];
  if (!gun) return;
  const before = scene.load.list.size;
  queueCarnivalArt(scene, next, gun);
  // With launchers won at the padlocks the next world opens with one not yet in hand: its pictures too.
  const owned = saveManager.load().unlockedGuns;
  const coming = prizeOn()
    ? LAUNCHER_DEFS.filter((g) => !owned.includes(g.id)).slice(0, PRIZES_AHEAD)
    : [];
  for (const g of coming) queueCarnivalArt(scene, next, g);
  // The one thing the next world's own gate would still ask for: the small picture of the world after it.
  if (!wheelOn()) preloadWorldThumb(scene, placeAt(journeyIndex(placeId) + 2));
  if (scene.load.list.size > before && !scene.load.isLoading()) scene.load.start();
}
