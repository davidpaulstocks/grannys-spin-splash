/**
 * The one hook `RestoreScene` calls as the bus leaves a place: when the map moment is due it
 * starts it (adding the scene on first use, so main.ts need not register it) and counts the ride
 * without asking for a commercial break; otherwise it does nothing and the ride goes on as before.
 */

import type Phaser from 'phaser';

import { adManager } from '../../../systems/AdManager';
import { saveManager } from '../../../systems/SaveManager';
import type { RestoreSceneData } from '../restoreRouting';
import { MAP_MOMENT_SCENE } from './mapMoment.data';
import { dueInputFor, mapMomentDue } from './mapMomentRules';
import { RestoreMapMoment, type MapMomentData } from './RestoreMapMoment';

/** Starts the map moment from `scene` when it is due; returns true when it took over (the caller must go no further). */
export function tryMapMoment(
  scene: Phaser.Scene,
  fromId: string,
  toId: string,
  next: RestoreSceneData,
): boolean {
  if (!mapMomentDue(dueInputFor(saveManager.load(), fromId, toId))) return false;
  adManager.recordRunCompleted(); // the ride counts; no ad stands before the reward
  if (!scene.scene.get(MAP_MOMENT_SCENE))
    scene.scene.add(MAP_MOMENT_SCENE, RestoreMapMoment, false);
  const data: MapMomentData = { fromId, toId, next };
  scene.scene.start(MAP_MOMENT_SCENE, data);
  return true;
}
