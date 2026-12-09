/**
 * A show lost to the clock, in miniature of the climax (owner, 2026-12-09): the scene holds a
 * heartbeat, the star's fill stops short and shudders while a spark fizzles, the instruments sag and
 * go grey one by one, the cage clangs shut with a shake, the leader slumps and one dry cloud puffs
 * over it. Then the end card. Everything is short-lived; a slow phone gets no shake, fewer sparks.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import { COLOUR } from '../../../utils/colour';
import type { Pt } from '../cageRules';
import { showLayout } from '../showLayout';
import type { ShowKit } from '../showKit';
import { FAIL_BEATS, SAG_ALPHA, SAG_SCALE, sagTimes } from './failRules';

const SPARKS = 6;
const DEPTH = 420;

/** Plays the failed show's beats from now; the caller opens the card at `FAIL_BEATS.card`. */
export function playFailSequence(scene: Phaser.Scene, kit: ShowKit, act: number): void {
  const at = (ms: number, fn: () => void): void => void scene.time.delayedCall(ms, fn);
  const pip = showLayout().pips[Math.min(act, 2)] ?? { x: 0, y: 0 };
  let head: Pt | null = null;
  at(FAIL_BEATS.hitStop, () => audioOrchestra.tick(true));
  at(FAIL_BEATS.sputter, () => fizzle(scene, pip.x, pip.y));
  at(FAIL_BEATS.sag, () => {
    const band = kit.wall.spinners;
    sagTimes(band.length).forEach((ms, i) => {
      at(ms, () => {
        const s = band[i];
        if (!s || !s.active) return;
        scene.tweens.add({
          targets: s,
          alpha: SAG_ALPHA,
          scaleY: s.scaleY * SAG_SCALE,
          duration: 220,
          ease: 'Quad.Out',
        });
      });
    });
  });
  at(FAIL_BEATS.clang, () => {
    waterSound.impact('metal', 0, 1);
    if (!LOW_POWER) scene.cameras.main.shake(220, 0.006);
    head = kit.leader?.slump() ?? null;
  });
  at(FAIL_BEATS.puff, () => {
    if (head) puff(scene, head.x, head.y);
  });
}

/** The star's gold stops short: a ring shudders at the pip and its sparks fall and die. */
function fizzle(scene: Phaser.Scene, x: number, y: number): void {
  const ring = scene.add.graphics({ x, y }).setDepth(DEPTH);
  ring.lineStyle(5, COLOUR.sunnyGold, 1);
  ring.strokeCircle(0, 0, 22);
  scene.tweens.add({
    targets: ring,
    x: { from: x - 5, to: x + 5 },
    duration: 50,
    yoyo: true,
    repeat: 4,
    onComplete: () => {
      scene.tweens.add({
        targets: ring,
        alpha: 0,
        duration: 250,
        onComplete: () => ring.destroy(),
      });
    },
  });
  const count = LOW_POWER ? 2 : SPARKS;
  for (let i = 0; i < count; i++) {
    const spark = scene.add.circle(x, y, 4, COLOUR.heatOrange).setDepth(DEPTH);
    scene.tweens.add({
      targets: spark,
      x: x + (i - count / 2) * 14,
      y: y + 40 + (i % 3) * 14,
      alpha: 0,
      duration: 500,
      ease: 'Quad.In',
      onComplete: () => spark.destroy(),
    });
  }
}

/** One dry grey cloud rises over the leader and thins out. */
function puff(scene: Phaser.Scene, x: number, y: number): void {
  const cloud = scene.add.ellipse(x, y, 90, 50, COLOUR.softSlate, 0.8).setDepth(DEPTH);
  scene.tweens.add({
    targets: cloud,
    y: y - 50,
    scale: 1.5,
    alpha: 0,
    duration: 800,
    ease: 'Quad.Out',
    onComplete: () => cloud.destroy(),
  });
}
