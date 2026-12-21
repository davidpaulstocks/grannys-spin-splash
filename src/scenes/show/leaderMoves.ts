/**
 * The bandleader's big movements, as tweens on its container: the leap in a big arc to the stage
 * spot, the landing's bounce, the run along the ground to the rescued row and the final bow.
 */

import type Phaser from 'phaser';

import { EASE } from '../../utils/tween';
import {
  CAGE_JOY_HOP_MS,
  CAGE_JOY_HOP_PX,
  CAGE_JOY_HOP_TOTAL_MS,
  hopFree,
  leapPoint,
  type Pt,
} from './cageRules';
import { LEADER_STAGE } from './climax/climax.data';

/** Leaps `box` from where it is to `feet`, growing to `toScale`; `onDone` is called as it lands. */
export function leapBox(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  feet: Pt,
  toScale: number,
  onDone: () => void,
): void {
  const from = { x: box.x, y: box.y };
  const fromScale = box.scaleX;
  const t = { v: 0 };
  scene.tweens.add({
    targets: t,
    v: 1,
    duration: LEADER_STAGE.leapMs,
    ease: 'Sine.InOut',
    onUpdate: () => {
      const p = leapPoint(from, feet, t.v);
      box.setPosition(p.x, p.y);
      box.setScale(fromScale + (toScale - fromScale) * t.v);
      box.setAngle(Math.sin(t.v * Math.PI * 2) * LEADER_STAGE.danceSwayDeg);
    },
    onComplete: onDone,
  });
}

/** The landing: stands on `feet` and bounces once. */
export function landBox(scene: Phaser.Scene, box: Phaser.GameObjects.Container, feet: Pt): void {
  box.setPosition(feet.x, feet.y).setAngle(0);
  scene.tweens.add({
    targets: box,
    y: feet.y - LEADER_STAGE.bouncePx,
    duration: LEADER_STAGE.bounceMs / 2,
    yoyo: true,
    ease: EASE.standardOut,
  });
}

/** Runs `box` to `feet`, shrinking to `scale`, over `ms`; `onDone` is called on arrival. */
export function runBox(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  feet: Pt,
  scale: number,
  ms: number,
  onDone: () => void,
): void {
  box.setAngle(0);
  scene.tweens.add({
    targets: box,
    x: feet.x,
    y: feet.y,
    scale,
    duration: ms,
    ease: 'Sine.InOut',
    onComplete: onDone,
  });
}

/** The bow: dips forward and back up, from standing at `standY`. */
export function bowBox(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  standY: number,
): void {
  box.setAngle(0);
  scene.tweens.add({
    targets: box,
    angle: LEADER_STAGE.bowDeg,
    y: standY + LEADER_STAGE.bouncePx * 0.4,
    duration: LEADER_STAGE.bowMs / 2,
    yoyo: true,
    ease: EASE.standardOut,
    onComplete: () => box.setAngle(0),
  });
}

/** A hop for joy inside the cage: up from `groundY` and back. */
export function joyHop(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  groundY: number,
): void {
  const now = scene.time.now;
  if (!hopFree(now, (box.getData('hopBusyUntil') as number | undefined) ?? 0)) return;
  box.setData('hopBusyUntil', now + CAGE_JOY_HOP_TOTAL_MS);
  scene.tweens.killTweensOf(box);
  box.setY(groundY);
  scene.tweens.add({
    targets: box,
    y: groundY - CAGE_JOY_HOP_PX,
    duration: CAGE_JOY_HOP_MS,
    yoyo: true,
    ease: EASE.standardOut,
  });
}
