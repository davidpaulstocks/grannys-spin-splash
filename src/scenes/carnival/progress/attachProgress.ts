/**
 * Wires the road to a carnival scene that has just been built (called once from `announceReady`): the
 * rail in the HUD strip (only with `?arm=rail:on`), its pictures fetched behind the play, and on a returning player's launch the
 * welcome back (the map card alone) before the cold open. `stepAsideForWin` is the end-of-place
 * moment's one hook: the rail steps aside, so the map card is the only progress picture on screen.
 * `queueWelcomeArt` puts the welcome's pictures on the world's own loader, so they are in on its first
 * frame. Nothing here when the win moment is off.
 */

import Phaser from 'phaser';

import { railOn, winOn } from '../../../systems/btFactors';
import { bandCompleted } from '../../../systems/funnelRoad';
import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import { isFirstLaunch } from '../resume';
import { simpleOn } from '../verb/verbArms';
import { journeyIndex } from '../win/journeyRules';
import { RAIL } from './progress.data';
import { progressHost } from './progressHost';
import {
  fetchRoadPictures,
  queueRoadPictures,
  roadPictures,
  welcomePictures,
} from './progressPictures';
import { bandCompletedBy, doneIndices, wantsWelcome } from './progressRules';
import { ProgressRail } from './ProgressRail';
import { WelcomeBack, markWelcomed, welcomeSeen } from './WelcomeBack';

const RAILS = new WeakMap<Phaser.Scene, ProgressRail>();
/** Frames longer than this are taken as this (a tab coming back must not leap the beats). */
const MAX_STEP_MS = 50;

function welcomeDue(placeId: string): boolean {
  const save = saveManager.load();
  return wantsWelcome({
    seen: welcomeSeen(),
    firstLaunch: isFirstLaunch(save),
    index: journeyIndex(placeId),
    doneCount: doneIndices(save).size,
  });
}

export function attachProgress(scene: Phaser.Scene): void {
  if (!winOn()) return;
  const h = progressHost(scene);
  const index = journeyIndex(h.placeId);
  if (index < 0) return;
  const done = doneIndices(saveManager.load());
  const ahead = RAIL.maxAhead[view.portrait ? 'portrait' : 'landscape'];
  fetchRoadPictures(scene, roadPictures(index, ahead + 1));
  // The rail is out of the HUD (the journey is on the end-of-place map card); `?arm=rail:on` brings it
  // back, in the cut-down HUD only (with the cuts off the chain meter and the wave dots are up there).
  const rail = simpleOn() && railOn() ? new ProgressRail(h, index, done) : null;
  if (rail) RAILS.set(scene, rail);
  let welcome = welcomeDue(h.placeId) ? new WelcomeBack(h, index, done, rail) : null;
  // Once a session, whatever the first world was: a later world (or a turned phone) has none.
  markWelcomed();
  const tick = (_time: number, delta: number): void => {
    const dt = Math.min(delta, MAX_STEP_MS);
    if (welcome?.update(dt)) welcome = null;
    rail?.update(dt);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__roadDebug', {
    rail: () => rail?.debug ?? null,
    welcome: () => welcome?.debug ?? null,
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    welcome?.destroy();
    rail?.destroy();
    RAILS.delete(scene);
  });
}

/** Before a world's first frame, with its own pictures: the welcome back's, when it will be shown. */
export function queueWelcomeArt(scene: Phaser.Scene, placeId: string): void {
  if (!winOn() || !welcomeDue(placeId)) return;
  const index = journeyIndex(placeId);
  // The card of the hop into it and the bus; the world's villain and singer for the card and the rail.
  queueRoadPictures(scene, [...welcomePictures(index), ...roadPictures(index, 0)]);
}

/**
 * The end of a place begins (place `index` is won and in the album): the rail steps aside, so the
 * moment's map card is the only progress picture on screen, and a band of five it completes is reported.
 */
export function stepAsideForWin(scene: Phaser.Scene, index: number): void {
  RAILS.get(scene)?.hideForWin();
  if (!winOn() || index < 0) return;
  const done = doneIndices(saveManager.load());
  done.add(index);
  if (bandCompletedBy(index, done)) bandCompleted();
}

/** The scene's rail, for the dev checks. */
export function railOf(scene: Phaser.Scene): ProgressRail | undefined {
  return RAILS.get(scene);
}
