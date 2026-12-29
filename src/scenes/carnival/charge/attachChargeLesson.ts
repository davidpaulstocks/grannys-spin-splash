/**
 * Wires the charge lesson to a carnival scene that has just been built (one line in `btHook.ts`): only in
 * the first two worlds, only while the player has fired fewer than two full blasts, and only with both
 * the charge and its lesson switched on. Nothing at all otherwise.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { isFirstLaunch } from '../resume';
import type { ScenePieces } from '../sceneHosts';
import { CHARGE_ON } from './charge.data';
import { CHARGE_TEACH_ON, LESSON_PLACES } from './chargeLesson.data';
import { ChargeLesson, type LessonDirector } from './ChargeLesson';
import { lessonLearned } from './lessonRules';
import { fullBlastsEver } from './lessonState';

interface Parts {
  _placeId: string;
  _rigId?: string | null;
  _director: LessonDirector;
  _pieces(): ScenePieces;
}

export function attachChargeLesson(scene: Phaser.Scene): void {
  const s = scene as unknown as Parts;
  if (oneBombNow() || !CHARGE_ON || !CHARGE_TEACH_ON || s._rigId) return;
  if (!LESSON_PLACES.includes(s._placeId) || lessonLearned(fullBlastsEver())) return;
  const lesson = new ChargeLesson(
    scene,
    s._pieces(),
    () => s._director,
    isFirstLaunch(saveManager.load()),
  );
  const onUpdate = (_time: number, delta: number): void => lesson.update(Math.min(delta, 100));
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => {
    scene.events.off('update', onUpdate);
    lesson.destroy();
  });
  setDebugHook('__chargeLesson', {
    info: () => ({
      pack: lesson.pack?.live.length ?? null,
      packAge: lesson.pack?.age ?? null,
      demo: lesson.demo.playing,
      loops: lesson.demo.loops,
      reason: lesson.reason,
      blasts: fullBlastsEver(),
      ctx: lesson.lastCtx,
    }),
    forcePack: () => lesson.forcePack(),
  });
}
