/** The teaching's small baked pieces: a four-point sparkle and a pulse ring. Nothing on screen is a live Graphics. */

import type Phaser from 'phaser';

import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { RING_PX, RING_RADIUS, RING_RADIUS_BLASTER, SPARKLE_RADIUS } from './teach.data';

const PAD = 4;
const WAIST = 0.28;

/** A gold four-point sparkle of the given radius. */
export function sparkle(scene: Phaser.Scene, radius = SPARKLE_RADIUS): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `teach-sparkle|${r}`;
  bakeGraphics(scene, key, r + PAD, (g) => {
    const w = r * WAIST;
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillPoints(
      [
        { x: 0, y: -r },
        { x: w, y: -w },
        { x: r, y: 0 },
        { x: w, y: w },
        { x: 0, y: r },
        { x: -w, y: w },
        { x: -r, y: 0 },
        { x: -w, y: -w },
      ],
      true,
    );
    g.lineStyle(2, COLOUR.cloud, 1).strokePoints(
      [
        { x: 0, y: -r },
        { x: r, y: 0 },
        { x: 0, y: r },
        { x: -r, y: 0 },
      ],
      true,
    );
  });
  return addBaked(scene, key);
}

/** A mint pulse ring (the bigger one for a blaster). */
export function pulseRing(scene: Phaser.Scene, big: boolean): Phaser.GameObjects.Image {
  const r = big ? RING_RADIUS_BLASTER : RING_RADIUS;
  const key = `teach-ring|${r}`;
  bakeGraphics(scene, key, r + RING_PX + PAD, (g) => {
    g.lineStyle(RING_PX, COLOUR.mintGreen, 1).strokeCircle(0, 0, r);
    g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, r + RING_PX / 2 + 1);
  });
  return addBaked(scene, key);
}

const GLOW_STEPS = 10;
const GLOW_STEP_ALPHA = 0.12;

/** A warm gold halo that is strongest at `solid` (the ring's edge) and fades out to `radius`. */
export function warmGlow(
  scene: Phaser.Scene,
  radius: number,
  solid: number,
): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const inner = Math.round(solid);
  const key = `teach-halo|${r}|${inner}`;
  bakeGraphics(scene, key, r + PAD, (g) => {
    g.fillStyle(COLOUR.sunnyGold, GLOW_STEP_ALPHA);
    for (let i = GLOW_STEPS; i >= 1; i--)
      g.fillCircle(0, 0, inner + ((r - inner) * i) / GLOW_STEPS);
  });
  return addBaked(scene, key);
}
