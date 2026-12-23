/**
 * The pull's plain baked pictures (the finger's tether, the limit ring, the ready ring and glow, the
 * streak bar) and how a bar is laid between two points. The band itself, its ties and its pouch are
 * drawn by rig/band (BandLook), shared by the pull and the slack band.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export interface Pt {
  x: number;
  y: number;
}

export const BAND_ART = {
  bar: 'ctl-band',
  tether: 'ctl-bar',
  limit: 'ctl-limit',
  ring: 'ctl-ready',
  glow: 'ctl-glow',
} as const;

/** A band's thickness at its fork end, slack, px (rig/band draws the band itself). */
export const BAND_THICK = 22;
/** Radius of the baked limit ring and of the ready ring, px. */
export const LIMIT_PX = 98;
export const RING_PX = 40;
/** The empty pouch is drawn this size (times the painted pouch, rig/band). */
export const CUP_SCALE = 1.2;

/** Bakes the band's pictures once (a no-op when they are already there). */
export function bakeBandArt(scene: Phaser.Scene): void {
  const bar = (key: string, fill: number): void =>
    bakeGraphicsRect(scene, key, 40, 8, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-40, -7, 80, 14, 7);
      g.fillStyle(fill, 1).fillRoundedRect(-38, -4.5, 76, 9, 4.5);
      g.fillStyle(0xffffff, fill === 0xffffff ? 0 : 0.35).fillRoundedRect(-36, -4, 72, 3, 1.5);
    });
  bar(BAND_ART.bar, 0xffffff);
  bar(BAND_ART.tether, COLOUR.heatOrange);
  bakeGraphics(scene, BAND_ART.limit, 104, (g) => {
    g.lineStyle(5, COLOUR.ink, 0.5).strokeCircle(0, 0, LIMIT_PX);
    g.lineStyle(3, 0xffffff, 0.8).strokeCircle(0, 0, LIMIT_PX);
  });
  bakeGraphics(scene, BAND_ART.ring, RING_PX + 6, (g) => {
    g.lineStyle(9, COLOUR.ink, 0.35).strokeCircle(0, 0, RING_PX);
    g.lineStyle(5, 0xffffff, 1).strokeCircle(0, 0, RING_PX);
  });
  bakeGraphics(scene, BAND_ART.glow, 64, (g) => {
    for (let i = 6; i >= 1; i--) g.fillStyle(0xffffff, 0.07).fillCircle(0, 0, i * 10);
  });
}

/** A hidden baked picture at `depth`, ready to be laid. */
export function bandImage(
  scene: Phaser.Scene,
  key: string,
  depth: number,
): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, key).setScale(BAKED_SCALE).setDepth(depth).setVisible(false);
}

/** Lays a bar picture from `a` to `b`, `thick` px across; returns its length. */
export function layBar(img: Phaser.GameObjects.Image, a: Pt, b: Pt, thick: number): number {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  img
    .setVisible(len > 1)
    .setPosition((a.x + b.x) / 2, (a.y + b.y) / 2)
    .setRotation(Math.atan2(b.y - a.y, b.x - a.x))
    .setDisplaySize(len, thick);
  return len;
}
