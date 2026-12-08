/**
 * The blot pictures Colour returning erases the dry layer with: four soft, irregular, white
 * shapes baked once (never per-frame Graphics). Each is a stack of noise-perturbed outlines, so
 * the middle is solid and the rim feathers out unevenly, like paint soaking into paper.
 */

import Phaser from 'phaser';

import { bakeGraphics } from '../../utils/bake';

export const BLOT_KEY_PREFIX = 'show-blot-';
export const BLOT_VARIANTS = 4;
/** A blot is baked this many logical px from its centre to its edge; its body is BODY_SHARE of that. */
export const BLOT_HALF_PX = 128;
const BODY_SHARE = 0.74;
export const BLOT_BODY_PX = BLOT_HALF_PX * BODY_SHARE;
const BLOT_POINTS = 48;
/** Each layer of a blot: how far in it sits and how much it erases; stacked, the middle is solid and the rim is soft. */
const BLOT_LAYERS: readonly (readonly [number, number])[] = [
  [1, 0.12],
  [0.9, 0.15],
  [0.8, 0.2],
  [0.7, 0.26],
  [0.58, 0.34],
  [0.46, 0.45],
  [0.34, 0.8],
];
/** The wobble of a blot's outline: harmonics and their share of the radius. */
const WOBBLE: readonly (readonly [number, number])[] = [
  [3, 0.16],
  [5, 0.1],
  [9, 0.06],
];
export const SEED_STEP = 2.399;
/** A deterministic 0 to 1 sequence, so every blot picture is the same on every run. */
function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Bakes the four blot pictures: soft, irregular, white; what they cover is what colour shows through. */
export function bakeBlots(scene: Phaser.Scene): void {
  for (let v = 0; v < BLOT_VARIANTS; v++) {
    bakeGraphics(scene, `${BLOT_KEY_PREFIX}${v}`, BLOT_HALF_PX, (g) => {
      const random = seeded(v * 7919 + 17);
      BLOT_LAYERS.forEach(([inset, alpha], layer) => {
        const phases = WOBBLE.map(() => random() * Math.PI * 2 + layer * SEED_STEP);
        const points: Phaser.Math.Vector2[] = [];
        for (let i = 0; i < BLOT_POINTS; i++) {
          const angle = (i / BLOT_POINTS) * Math.PI * 2;
          let radius = 1;
          WOBBLE.forEach(([harmonic, share], h) => {
            radius += share * Math.sin(angle * harmonic + (phases[h] ?? 0));
          });
          const r = BLOT_BODY_PX * inset * radius;
          points.push(new Phaser.Math.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
        }
        g.fillStyle(0xffffff, alpha);
        g.fillPoints(points, true);
      });
    });
  }
}
