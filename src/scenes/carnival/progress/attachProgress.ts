/**
 * Wires the road to a carnival scene that has just been built (called once from `announceReady`): the
 * rail in the HUD strip, its pictures fetched behind the play, and on a returning player's launch the
 * welcome back before the cold open. `roadAtWin` is the end-of-place moment's one hook: the rail steps
 * aside and the road ahead takes its turn. `queueWelcomeArt` puts the welcome's pictures on the world's
 * own loader, so they are in on its first frame. Nothing here when the win moment is off.
 */

import Phaser from 'phaser';

import { winOn } from '../../../systems/btFactors';
import { bandCompleted } from '../../../systems/funnelRoad';
import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import { isFirstLaunch } from '../resume';
import { prizeOn, simpleOn } from '../verb/verbArms';
import { journeyIndex } from '../win/journeyRules';
import type { WinLayout } from '../win/winLayout';
import { aheadRect } from './aheadPlace';
import { AHEAD, AHEAD_BEATS, RAIL } from './progress.data';
import { progressHost } from './progressHost';
import {
  fetchRoadPictures,
  nextLauncherPicture,
  queueRoadPictures,
  roadPictures,
  welcomePictures,
} from './progressPictures';
import { bandCompletedBy, doneIndices, wantsWelcome } from './progressRules';
import { ProgressRail } from './ProgressRail';
import { RoadAhead } from './RoadAhead';
import { aheadFrame } from './roadBeats';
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
  // The rail belongs to the cut-down HUD: with the cuts off the chain meter and the wave dots are back up there.
  const rail = simpleOn() ? new ProgressRail(h, index, done) : null;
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
  queueRoadPictures(scene, [...welcomePictures(index), ...roadPictures(index, AHEAD.ahead)]);
}

/** The road ahead inside the end-of-place moment, as the moment drives it. */
export interface RoadAtWin {
  /** Extra time the moment holds before its card is flown into. */
  readonly holdMs: number;
  update(tMs: number, diveAtMs: number, skipped: boolean): void;
  destroy(): void;
}

/**
 * The end of a place begins (place `index` is won; `next` is the next place's id, null at the
 * journey's end): the rail steps aside and the road ahead is laid out in the room the singer leaves.
 */
export function roadAtWin(
  scene: Phaser.Scene,
  l: WinLayout,
  index: number,
  next: string | null,
  hasPrize: boolean,
): RoadAtWin | null {
  RAILS.get(scene)?.hideForWin();
  if (!winOn() || index < 0) return null;
  const save = saveManager.load();
  const done = doneIndices(save);
  done.add(index);
  const v = {
    left: view.left,
    top: view.top,
    width: view.width,
    height: view.height,
    portrait: view.portrait,
  };
  const road = new RoadAhead(scene, {
    rect: aheadRect(v, l, hasPrize),
    at: index,
    done,
    arriving: next ? 'next' : 'current',
    launcher: next && prizeOn() ? nextLauncherPicture(save.unlockedGuns) : null,
    portrait: view.portrait,
    depth: AHEAD.depth,
  });
  if (bandCompletedBy(index, done)) bandCompleted();
  return {
    holdMs: next ? AHEAD_BEATS.holdMs : 0,
    update: (tMs, diveAtMs, skipped) => road.update(aheadFrame(tMs, diveAtMs, skipped), tMs),
    destroy: () => road.destroy(),
  };
}

/** The scene's rail, for the dev checks. */
export function railOf(scene: Phaser.Scene): ProgressRail | undefined {
  return RAILS.get(scene);
}
