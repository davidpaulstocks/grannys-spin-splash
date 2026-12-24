/** Wires the Breakthrough session meter to a Carnival scene's first inputs (lane M). */

import type Phaser from 'phaser';
import { BreakthroughSession } from '../../systems/btSession';
import { attachJeopardy } from './jeopardy/attachJeopardy';
import { attachBossFinish } from './jeopardy/mercy/BossFinishLook';

/** Creates the session meter and reports the first pointer input by kind (touch, press or move). */
export function attachBreakthrough(scene: Phaser.Scene): BreakthroughSession {
  const session = new BreakthroughSession();
  const kindOf = (p: Phaser.Input.Pointer, down: boolean) =>
    p.wasTouch ? 'touch' : down ? 'press' : 'move';
  scene.input.on('pointermove', (p: Phaser.Input.Pointer) => session.input(kindOf(p, false)));
  scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => session.input(kindOf(p, true)));
  attachJeopardy(scene);
  attachBossFinish(scene);
  return session;
}
