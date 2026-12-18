/** Short-lived pieces of the wall enemies' arrival and wash-away: flung droplets, sliding drips, flakes, the shine. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { ENEMY_DEPTH, DRIP_SLIDE_MS, DRIP_SLIDE_PX } from './enemy.data';

/** What throws the pieces. */
export interface FlingSpec {
  /** Texture of each piece. */
  readonly key: string;
  readonly x: number;
  readonly y: number;
  readonly count: number;
  /** Where they go: radians of the cone's middle and its half width (a full circle is PI). */
  readonly angle: number;
  readonly spread: number;
  /** Speed range, px/s, gravity px/s^2 and life, ms. */
  readonly speed: { readonly min: number; readonly max: number };
  readonly gravity: number;
  readonly ms: number;
  /** Size of each, as a multiple of its texture's natural size. */
  readonly size: number;
  /** Pieces spread over this many ms (a cascade) instead of all at once. */
  readonly stagger?: number;
}

/** Throws droplets (or flakes) along ballistic paths; each is removed when its flight ends. */
export function fling(scene: Phaser.Scene, spec: FlingSpec): void {
  const count = LOW_POWER ? Math.ceil(spec.count / 2) : spec.count;
  for (let i = 0; i < count; i++) {
    const a = spec.angle + (Math.random() * 2 - 1) * spec.spread;
    const v = spec.speed.min + Math.random() * (spec.speed.max - spec.speed.min);
    const piece = scene.add
      .image(spec.x, spec.y, spec.key)
      .setDepth(ENEMY_DEPTH + 2)
      .setScale(BAKED_SCALE * spec.size * (0.7 + Math.random() * 0.6))
      .setAlpha(0);
    const seconds = spec.ms / 1000;
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: spec.ms,
      delay: spec.stagger ? Math.random() * spec.stagger : 0,
      onStart: () => piece.setAlpha(1),
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 0;
        const t = k * seconds;
        piece.setPosition(
          spec.x + Math.cos(a) * v * t,
          spec.y + Math.sin(a) * v * t + 0.5 * spec.gravity * t * t,
        );
        piece.setRotation(piece.rotation + 0.12);
        piece.setAlpha(1 - k ** 3);
      },
      onComplete: () => piece.destroy(),
    });
  }
}

/** One drip that slides slowly down from (x, y), stretching, then fades. */
export function slideDrip(scene: Phaser.Scene, key: string, x: number, y: number): void {
  const drip = scene.add
    .image(x, y, key)
    .setDepth(ENEMY_DEPTH + 1)
    .setScale(BAKED_SCALE * 0.9, BAKED_SCALE * 0.9);
  const slide = DRIP_SLIDE_PX.min + Math.random() * (DRIP_SLIDE_PX.max - DRIP_SLIDE_PX.min);
  scene.tweens.add({
    targets: drip,
    y: y + slide,
    scaleY: BAKED_SCALE * 1.5,
    alpha: 0,
    duration: DRIP_SLIDE_MS,
    ease: 'Sine.easeIn',
    onComplete: () => drip.destroy(),
  });
}
