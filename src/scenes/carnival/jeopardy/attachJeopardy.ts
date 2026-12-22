/** Starts the jeopardy for a carnival scene when its arm is on (called once from the breakthrough hook). */

import type Phaser from 'phaser';

import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { Jeopardy } from './Jeopardy';
import { jeopOn } from './jeopardyArm';
import { installJeopDebug } from './jeopardyDebug';
import { hostOf } from './jeopardyHost';

export function attachJeopardy(scene: Phaser.Scene): Jeopardy | null {
  if (!jeopOn()) return null;
  const j = new Jeopardy(hostOf(scene));
  if (TEST_LINKS_ENABLED) installJeopDebug(j, () => j.spawnHeart());
  return j;
}
