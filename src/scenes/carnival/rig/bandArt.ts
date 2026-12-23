/**
 * The band's baked pictures and how a band is laid between two points: shared by the pull (controls/SlingBand)
 * and the band hanging slack on a launcher painted without one (RestBand), so the two are one band to the eye.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { bandThin } from './slingFeelRules';

export interface Pt {
  x: number;
  y: number;
}

export const BAND_ART = {
  bar: 'ctl-band',
  tether: 'ctl-bar',
  limit: 'ctl-limit',
  cup: 'ctl-cup',
  ring: 'ctl-ready',
  glow: 'ctl-glow',
} as const;

/** A band's thickness slack, px, and the rubber's colour slack and at full strain. */
export const BAND_THICK = 22;
export const RUBBER = 0xf2a54a;
export const RUBBER_HOT = 0xff5a3c;
/** Radius of the baked limit ring and of the ready ring, px. */
export const LIMIT_PX = 98;
export const RING_PX = 40;
/** The empty pouch is drawn this size (times the baked cup). */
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
  bakeGraphics(scene, BAND_ART.cup, 34, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(-6, 0, 34, 62);
    g.fillStyle(0x8a5a3a, 1).fillEllipse(-6, 0, 27, 54);
    g.fillStyle(0xb37a4f, 1).fillEllipse(-9, 0, 14, 40);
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

/** Both bands from their ties to `to`, thinner the further they stretch. */
export function layBands(
  bands: readonly Phaser.GameObjects.Image[],
  ties: readonly [Pt, Pt],
  to: Pt,
  tint: number,
): void {
  const rest = Math.max(30, Math.hypot(ties[1].x - ties[0].x, ties[1].y - ties[0].y) / 2);
  ties.forEach((t, i) => {
    const img = bands[i];
    if (!img) return;
    const len = Math.hypot(to.x - t.x, to.y - t.y);
    layBar(img, t, to, BAND_THICK * bandThin(rest, len));
    img.setTint(tint);
  });
}

/** The empty leather pouch at `at`, its open side facing along `angle`. */
export function layCup(img: Phaser.GameObjects.Image, at: Pt, angle: number, scale: number): void {
  const s = BAKED_SCALE * scale;
  img
    .setVisible(true)
    .setPosition(at.x - Math.cos(angle) * 16 * s, at.y - Math.sin(angle) * 16 * s)
    .setRotation(angle)
    .setScale(s * 1.05);
}
