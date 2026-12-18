/**
 * The dirt splat, drawn once per shape and colour into a texture (3 shapes x mud and slime): a thick
 * wet mass of overlapping blobs with a dark rim, a shaded underside, glossy highlights, flung arms
 * ending in lumps, speckles and three long drips. Nothing here runs while the game does.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { DIRT_PALETTE, SPLAT_HALF_SIZE_PX, type SplatColour } from './enemy.data';

/** The texture of shape `variant` in `colour`. */
export function splatKey(variant: number, colour: SplatColour): string {
  return `enemy_splat_${colour}_${variant}`;
}

/** A small seeded random, so a shape is the same every time. */
function seeded(seed: number): () => number {
  let a = seed * 2654435761 + 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Blob {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

const TAU = Math.PI * 2;

/** The blobs of one shape: a main mass, satellites round it and arms of shrinking lumps. */
function shapeOf(variant: number): { blobs: Blob[]; drips: Blob[] } {
  const rnd = seeded(variant + 11);
  const blobs: Blob[] = [{ x: 0, y: 0, r: 74 + rnd() * 8 }];
  const satellites = 5 + variant;
  for (let i = 0; i < satellites; i++) {
    const a = (i / satellites) * TAU + rnd() * 0.5;
    const d = 52 + rnd() * 34;
    blobs.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, r: 30 + rnd() * 26 });
  }
  const arms = 7 + variant;
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * TAU + rnd() * 0.6;
    const reach = 100 + rnd() * 60;
    const links = 3 + Math.floor(rnd() * 2);
    for (let k = 0; k < links; k++) {
      const t = (k + 1) / links;
      blobs.push({
        x: Math.cos(a) * reach * (0.55 + 0.45 * t),
        y: Math.sin(a) * reach * (0.55 + 0.45 * t),
        r: 17 * (1.1 - t * 0.7) + rnd() * 5,
      });
    }
  }
  const drips: Blob[] = [];
  for (let i = 0; i < 3; i++) {
    drips.push({ x: -50 + i * 48 + rnd() * 16, y: 60 + rnd() * 14, r: 11 + rnd() * 5 });
  }
  return { blobs, drips };
}

function fillBlobs(g: Phaser.GameObjects.Graphics, blobs: readonly Blob[], grow: number): void {
  for (const b of blobs) g.fillCircle(b.x, b.y, b.r + grow);
}

/** One drip: a tapering tail from the mass down to a round drop with a gleam. */
function drawDrip(
  g: Phaser.GameObjects.Graphics,
  d: Blob,
  length: number,
  body: number,
  rim: number,
  light: number,
): void {
  const bottom = d.y + length;
  for (const [grow, colour] of [
    [4, rim],
    [0, body],
  ] as const) {
    g.fillStyle(colour, 1);
    g.fillTriangle(d.x - d.r * 0.9 - grow, d.y, d.x + d.r * 0.9 + grow, d.y, d.x, bottom - d.r);
    g.fillCircle(d.x, bottom, d.r + grow);
  }
  g.fillStyle(light, 0.7);
  g.fillCircle(d.x - d.r * 0.35, bottom - d.r * 0.3, d.r * 0.32);
}

/** Bakes shape `variant` in `colour` if it has not been baked. */
export function bakeSplat(scene: Phaser.Scene, variant: number, colour: SplatColour): string {
  const key = splatKey(variant, colour);
  const pal = DIRT_PALETTE[colour];
  const { blobs, drips } = shapeOf(variant);
  const rnd = seeded(variant * 7 + 3);
  bakeGraphics(scene, key, SPLAT_HALF_SIZE_PX, (g) => {
    // The rim first: every blob a little bigger, so the whole mass has one dark outline.
    g.fillStyle(pal.rim, 1);
    fillBlobs(g, blobs, 6);
    for (const d of drips) drawDrip(g, d, 78 + rnd() * 30, pal.rim, pal.rim, pal.rim);
    for (const d of drips) {
      // Redrawn in the body colour over the dark ones just laid, which leaves the rim showing.
      drawDrip(g, d, 78 + rnd() * 30 - 3, pal.body, pal.rim, pal.light);
    }
    g.fillStyle(pal.body, 1);
    fillBlobs(g, blobs, 0);
    // A heavier, darker underside, so the mass looks thick.
    g.fillStyle(pal.rim, 0.16);
    for (const b of blobs) g.fillCircle(b.x + 4, b.y + b.r * 0.35, b.r * 0.72);
    // Wet gloss: a pale arc and a bright dot on the top left of every large blob.
    for (const b of blobs) {
      if (b.r < 24) continue;
      g.fillStyle(pal.light, 0.5);
      g.fillEllipse(b.x - b.r * 0.34, b.y - b.r * 0.46, b.r * 0.7, b.r * 0.3);
      g.fillStyle(COLOUR.cloud, 0.85);
      g.fillCircle(b.x - b.r * 0.42, b.y - b.r * 0.5, Math.max(3, b.r * 0.11));
    }
    // Lumps and speckles.
    for (let i = 0; i < 26; i++) {
      const a = rnd() * TAU;
      const d = rnd() * 78;
      const dark = rnd() < 0.5;
      g.fillStyle(dark ? pal.flake : pal.light, dark ? 0.8 : 0.55);
      g.fillCircle(Math.cos(a) * d, Math.sin(a) * d, 2 + rnd() * 5);
    }
    // Flecks flung well outside.
    g.fillStyle(pal.rim, 1);
    for (let i = 0; i < 10; i++) {
      const a = rnd() * TAU;
      g.fillCircle(
        Math.cos(a) * (150 + rnd() * 40),
        Math.sin(a) * (150 + rnd() * 40),
        3 + rnd() * 4,
      );
    }
  });
  return key;
}

/** The drop and flake textures, and the rainbow shine ring, shared by every enemy. */
export const BIT_KEY = {
  drop: (colour: SplatColour): string => `enemy_drop_${colour}`,
  flake: (colour: SplatColour): string => `enemy_flake_${colour}`,
  shine: 'enemy_shine',
  badge: 'enemy_badge',
} as const;

const BAND_COLOURS = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.mintGreen, COLOUR.waterBlue];
const SHINE_HALF = 150;
const BADGE_HALF = 34;

/** Bakes the shared small pieces if they have not been baked. */
export function bakeEnemyBits(scene: Phaser.Scene): void {
  for (const colour of ['mud', 'slime'] as const) {
    const pal = DIRT_PALETTE[colour];
    bakeGraphics(scene, BIT_KEY.drop(colour), 14, (g) => {
      g.fillStyle(pal.rim, 1);
      g.fillTriangle(0, -13, -8, 2, 8, 2);
      g.fillCircle(0, 4, 9);
      g.fillStyle(pal.body, 1);
      g.fillTriangle(0, -10, -6, 2, 6, 2);
      g.fillCircle(0, 4, 6.5);
      g.fillStyle(pal.light, 0.8);
      g.fillCircle(-2.5, 2, 2.2);
    });
    bakeGraphics(scene, BIT_KEY.flake(colour), 10, (g) => {
      g.fillStyle(pal.flake, 1);
      g.fillTriangle(-8, 5, 2, -8, 8, 4);
      g.fillStyle(pal.light, 0.5);
      g.fillTriangle(-4, 2, 1, -4, 3, 2);
    });
  }
  bakeGraphics(scene, BIT_KEY.shine, SHINE_HALF, (g) => {
    BAND_COLOURS.forEach((colour, i) => {
      g.lineStyle(9, colour, 0.8);
      g.strokeCircle(0, 0, SHINE_HALF - 14 - i * 9);
    });
  });
  bakeGraphics(scene, BIT_KEY.badge, BADGE_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, BADGE_HALF - 2);
    g.fillStyle(COLOUR.danger, 1);
    g.fillCircle(0, 0, BADGE_HALF - 7);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRoundedRect(-4, -18, 8, 20, 4);
    g.fillCircle(0, 11, 4.6);
  });
}
