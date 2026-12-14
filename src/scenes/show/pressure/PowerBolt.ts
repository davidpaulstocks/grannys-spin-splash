/**
 * What a press of FIRE (or a click, tap or Space) looks like (owner, 2026-12-14: "the fire button
 * doesn't feel like it does anything of value"): a fat slug of water that shoots from the muzzle to
 * where the blaster is aimed with a bright core and a tail behind it, a splash where it lands, and
 * a burst at the muzzle. It is fatter the more pressure is built, so mashing visibly pays.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { COLOUR } from '../../../utils/colour';

/** Width at the muzzle: the least, and the most added at full pressure (px). */
const BASE_WIDTH = 26;
const PRESSURE_WIDTH = 30;
/** Width at the far end (px). */
const TIP_WIDTH = 7;
/** The slug's life, ms; it reaches the target in the first part of it. */
const LIFE_MS = 190;
const HEAD_SHARE = 0.4;
const DEPTH = 45;

export class PowerBolt {
  constructor(private readonly _scene: Phaser.Scene) {}

  /** Fires one slug from `from` to `to`; `level` is the pressure, 0 to 1. */
  fire(
    from: { x: number; y: number },
    to: { x: number; y: number },
    level: number,
    colour: number = COLOUR.waterBlue,
  ): void {
    const scene = this._scene;
    const g = scene.add.graphics().setDepth(DEPTH);
    const width = BASE_WIDTH + PRESSURE_WIDTH * Math.max(0, Math.min(1, level));
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const draw = (tail: number, head: number): void => {
      const ax = from.x + dx * tail;
      const ay = from.y + dy * tail;
      const bx = from.x + dx * head;
      const by = from.y + dy * head;
      const wa = width * (1 - tail) + TIP_WIDTH * tail;
      const wb = width * (1 - head) + TIP_WIDTH * head;
      const poly = (k: number, fill: number, alpha: number): void => {
        g.fillStyle(fill, alpha);
        g.fillPoints(
          [
            { x: ax + nx * wa * k, y: ay + ny * wa * k },
            { x: bx + nx * wb * k, y: by + ny * wb * k },
            { x: bx - nx * wb * k, y: by - ny * wb * k },
            { x: ax - nx * wa * k, y: ay - ny * wa * k },
          ],
          true,
        );
      };
      g.clear();
      poly(0.5, COLOUR.ink, 0.35);
      poly(0.42, colour, 0.95);
      poly(0.2, COLOUR.cloud, 0.95);
      g.fillStyle(colour, 1);
      g.fillCircle(bx, by, wb * 0.5);
    };
    const state = { p: 0 };
    scene.tweens.add({
      targets: state,
      p: 1,
      duration: LIFE_MS,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        const head = Math.min(1, state.p / HEAD_SHARE);
        const tail = Math.max(0, (state.p - HEAD_SHARE) / (1 - HEAD_SHARE));
        draw(Math.min(tail, head), head);
        g.setAlpha(1 - Math.max(0, state.p - 0.7) / 0.3);
      },
      onComplete: () => g.destroy(),
    });
    // The landing: a splash of water where it arrives, after the head has got there.
    scene.time.delayedCall(LIFE_MS * HEAD_SHARE * 0.6, () => {
      spawnSparks(scene, to.x, to.y, colour);
      if (!LOW_POWER) spawnSparks(scene, to.x, to.y, COLOUR.cloud);
    });
    spawnSparks(scene, from.x, from.y, COLOUR.cloud);
    // A ring opens where the water lands, so a press is seen even on a small screen.
    const ring = scene.add
      .circle(to.x, to.y, 16)
      .setStrokeStyle(6, COLOUR.cloud, 1)
      .setDepth(DEPTH);
    scene.tweens.add({
      targets: ring,
      scale: 3.2,
      alpha: 0,
      delay: LIFE_MS * HEAD_SHARE * 0.6,
      duration: 320,
      onComplete: () => ring.destroy(),
    });
  }
}
