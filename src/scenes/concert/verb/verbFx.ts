/** What one hit throws, baked from the shared impact pool (capped at 120 pieces): droplets, a ring, a camera nudge, a lock ring. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { impactPoolFor } from '../../../entities/waterParticle/impactPool';
import { EASE } from '../../../utils/tween';
import { DROPLET, DROPLETS, DROPLETS_LOW, HIT_RING, LOCK_RING, NUDGE } from './verb.data';

const TAU = Math.PI * 2;

/** Water-coloured droplets thrown up and out from (`x`, `y`). */
export function droplets(scene: Phaser.Scene, x: number, y: number, colour: number): void {
  const pool = impactPoolFor(scene);
  const n = LOW_POWER ? DROPLETS_LOW : DROPLETS;
  const turn = Math.random() * TAU;
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU;
    const reach = DROPLET.reach * (0.6 + Math.random() * 0.6);
    pool.play({
      kind: 'hit',
      shape: 'circle',
      size: DROPLET.size,
      x,
      y,
      colour,
      alpha: 0.95,
      to: {
        x: x + Math.cos(a) * reach,
        y: y + Math.sin(a) * reach + DROPLET.fall,
        scale: 0.3,
      },
      duration: DROPLET.ms,
      ease: EASE.standardOut,
    });
  }
}

/** A ring round an instrument of radius `r`, in `colour`. */
export function hitRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  r: number,
  colour: number,
): void {
  impactPoolFor(scene).play({
    kind: 'hit',
    shape: 'ring',
    size: r * HIT_RING.share,
    thickness: HIT_RING.stroke,
    x,
    y,
    colour,
    strokeColour: colour,
    alpha: 0.9,
    to: { scale: HIT_RING.growth },
    duration: HIT_RING.ms,
    ease: EASE.standardOut,
  });
}

/** A tight ring that shrinks onto an instrument as the aim locks on to it. */
export function lockRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  r: number,
  colour: number,
): void {
  impactPoolFor(scene).play({
    kind: 'hit',
    shape: 'ring',
    size: r,
    thickness: LOCK_RING.stroke,
    x,
    y,
    colour,
    strokeColour: colour,
    alpha: 0.9,
    startScale: LOCK_RING.from,
    to: { scale: 1 },
    duration: LOCK_RING.ms,
    ease: EASE.standardOut,
  });
}

/** The picture leans a hair toward the hit and settles back (not on phones). */
export function nudgeToward(scene: Phaser.Scene, dx: number, dy: number): void {
  if (LOW_POWER) return;
  const cam = scene.cameras.main;
  const len = Math.hypot(dx, dy) || 1;
  const [sx, sy] = [cam.scrollX, cam.scrollY];
  scene.tweens.add({
    targets: cam,
    scrollX: sx + (dx / len) * NUDGE.px,
    scrollY: sy + (dy / len) * NUDGE.px,
    duration: NUDGE.ms,
    yoyo: true,
    ease: EASE.standardOut,
  });
}

/** A buzz on a finger: guarded, and a no-op where the device cannot vibrate. */
export function haptic(ms: number): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  navigator.vibrate(ms);
}
