/**
 * The big moments' pictures, each drawn once into a texture (never redrawn per frame): a gold
 * coin, a gold shard, a grey iron shard, the comet's star head, a soft glow, a thick ring and a
 * spark. The show's end removes them (`removeClimaxArt`).
 */

import type Phaser from 'phaser';

import { bakeCoinOr, bakeSpinFrames } from '../../../ui/coinArt';
import { bakeGraphics, textureIsLive } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { GOLD, GOLD_DEEP, GOLD_PALE } from './climax.data';

/** The textures' keys. */
export const CLIMAX_ART = {
  coin: 'climax-coin',
  /** The painted full coin's spin frames (baked only when the painted coin is loaded). */
  coinSpin: 'climax-coin-spin',
  shard: 'climax-shard',
  iron: 'climax-iron',
  star: 'climax-star',
  glow: 'climax-glow',
  ring: 'climax-ring',
  spark: 'climax-spark',
} as const;

const COIN_R = 16;
/** The big painted coin (a chest's or the water's pour) is drawn this much bigger than the rain's small one. */
const BIG_COIN_R = 24;
const SHARD_R = 12;
const STAR_R = 26;
const GLOW_R = 64;
const RING_R = 64;
const RING_STROKE = 9;
const SPARK_R = 7;
const GLOW_STEPS = 10;

/** Bakes every picture (once; asking again does nothing). */
export function bakeClimaxArt(scene: Phaser.Scene): void {
  // The small painted coin when it is loaded, else the drawn one.
  bakeCoinOr(scene, CLIMAX_ART.coin, 'coin_mini', COIN_R + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, COIN_R + 3);
    g.fillStyle(GOLD_DEEP, 1);
    g.fillCircle(0, 0, COIN_R);
    g.fillStyle(GOLD, 1);
    g.fillCircle(-1.5, -1.5, COIN_R * 0.78);
    g.fillStyle(GOLD_PALE, 1);
    g.fillCircle(-COIN_R * 0.3, -COIN_R * 0.32, COIN_R * 0.26);
  });
  bakeSpinFrames(scene, CLIMAX_ART.coinSpin, BIG_COIN_R + 3);
  const shard = (key: string, fill: number, edge: number): void =>
    bakeGraphics(scene, key, SHARD_R + 3, (g) => {
      const pts = [
        { x: -SHARD_R, y: SHARD_R * 0.7 },
        { x: -SHARD_R * 0.2, y: -SHARD_R },
        { x: SHARD_R, y: -SHARD_R * 0.1 },
        { x: SHARD_R * 0.35, y: SHARD_R },
      ];
      g.fillStyle(COLOUR.ink, 1);
      g.lineStyle(5, COLOUR.ink, 1);
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
      g.fillStyle(fill, 1);
      g.fillPoints(
        pts.map((p) => ({ x: p.x * 0.8, y: p.y * 0.8 })),
        true,
      );
      g.fillStyle(edge, 1);
      g.fillTriangle(-SHARD_R * 0.6, SHARD_R * 0.4, -SHARD_R * 0.1, -SHARD_R * 0.7, 0, 0);
    });
  shard(CLIMAX_ART.shard, GOLD, GOLD_PALE);
  shard(CLIMAX_ART.iron, 0x6b6f8c, 0xa7abc4);
  bakeGraphics(scene, CLIMAX_ART.star, STAR_R + 4, (g) => {
    const star = (r: number): { x: number; y: number }[] =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const k = i % 2 === 0 ? r : r * 0.45;
        return { x: Math.cos(a) * k, y: Math.sin(a) * k };
      });
    g.lineStyle(7, COLOUR.ink, 1);
    g.strokePoints(star(STAR_R), true);
    g.fillStyle(GOLD, 1);
    g.fillPoints(star(STAR_R), true);
    g.fillStyle(GOLD_PALE, 1);
    g.fillPoints(star(STAR_R * 0.5), true);
  });
  bakeGraphics(scene, CLIMAX_ART.glow, GLOW_R, (g) => {
    for (let i = 0; i < GLOW_STEPS; i++) {
      const k = 1 - i / GLOW_STEPS;
      g.fillStyle(GOLD_PALE, 0.07 + (1 - k) * 0.06);
      g.fillCircle(0, 0, GLOW_R * k);
    }
  });
  bakeGraphics(scene, CLIMAX_ART.ring, RING_R + RING_STROKE, (g) => {
    g.lineStyle(RING_STROKE + 6, COLOUR.ink, 0.9);
    g.strokeCircle(0, 0, RING_R);
    g.lineStyle(RING_STROKE, GOLD, 1);
    g.strokeCircle(0, 0, RING_R);
  });
  bakeGraphics(scene, CLIMAX_ART.spark, SPARK_R + 2, (g) => {
    g.fillStyle(GOLD_PALE, 1);
    g.fillCircle(0, 0, SPARK_R);
    g.fillStyle(GOLD, 0.8);
    g.fillCircle(0, 0, SPARK_R * 0.55);
  });
}

/** The ring texture's radius (px), so a ring can be scaled to reach a given distance. */
export const CLIMAX_RING_RADIUS = RING_R;
/** The glow texture's radius, px. */
export const CLIMAX_GLOW_RADIUS = GLOW_R;

/**
 * The four spin frames of the big painted coin (coin, turn, edge, turn), or undefined when the
 * painted coin is not loaded (a big payout then uses the small coin and its rotation).
 */
export function climaxCoinFrames(scene: Phaser.Scene): readonly string[] | undefined {
  const keys = [0, 1, 2, 1].map((i) => `${CLIMAX_ART.coinSpin}-${i}`);
  return keys.every((k) => textureIsLive(scene, k)) ? keys : undefined;
}

/** Takes the pictures out of the texture cache. */
export function removeClimaxArt(scene: Phaser.Scene): void {
  for (const key of Object.values(CLIMAX_ART)) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
  for (let i = 0; i < 3; i++) {
    const key = `${CLIMAX_ART.coinSpin}-${i}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
}
