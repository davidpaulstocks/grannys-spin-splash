/** The dotted arc that shows where a thrown musician is about to fly (shimmering until it is thrown). */

import type Phaser from 'phaser';

import { addBaked } from '../../../../utils/bake';
import { FLYER_KEY } from './flyerArt';
import { pointAt, type Launch } from './flyerRules';

const GHOST_DEPTH = 40;
const GHOST_ALPHA = 0.6;
const SHIMMER_BASE = 0.45;
const SHIMMER_SWING = 0.25;
const SHIMMER_MS = 90;

/** `dots` dots along the launch's climb to its peak. */
export function ghostDots(
  scene: Phaser.Scene,
  l: Launch,
  dots: number,
): Phaser.GameObjects.Image[] {
  const out: Phaser.GameObjects.Image[] = [];
  for (let k = 1; k <= dots; k++) {
    const p = pointAt(l, (l.peakMs * k) / dots);
    out.push(
      addBaked(scene, FLYER_KEY.dot)
        .setPosition(p.x, p.y)
        .setDepth(GHOST_DEPTH)
        .setAlpha(GHOST_ALPHA),
    );
  }
  return out;
}

/** Makes every dot shimmer at `elapsedMs` of the preview. */
export function shimmer(
  ghosts: readonly (readonly Phaser.GameObjects.Image[])[],
  elapsedMs: number,
): void {
  const pulse = SHIMMER_BASE + SHIMMER_SWING * Math.sin(elapsedMs / SHIMMER_MS);
  for (const dots of ghosts) for (const d of dots) d.setAlpha(pulse);
}
