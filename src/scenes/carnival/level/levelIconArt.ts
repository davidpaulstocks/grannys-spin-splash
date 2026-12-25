/**
 * The powers' pictograms, each drawn once into a texture (`utils/bake.ts`): the small icon at the
 * bar's end and in the row of powers held, the big one a level-up throws up the screen (a Water Blue
 * disc in a gold ring with an Ink outline, the glyph in Cloud with an Ink shadow), the rays behind it
 * and the wash's ring of water.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { LevelGift } from './level.data';

/** The glyph for `gift` at size `s` (half its reach), in `colour`. */
function drawGlyph(
  g: Phaser.GameObjects.Graphics,
  gift: LevelGift,
  s: number,
  colour: number,
): void {
  const lw = Math.max(3, s * 0.2);
  g.fillStyle(colour, 1);
  g.lineStyle(lw, colour, 1);
  if (gift === 'size') {
    // A fat drop.
    g.fillCircle(0, s * 0.28, s * 0.66);
    g.fillTriangle(-s * 0.58, s * 0.08, s * 0.58, s * 0.08, 0, -s);
  } else if (gift === 'reload') {
    // Two chevrons: faster.
    for (const off of [-s * 0.62, s * 0.08])
      g.fillTriangle(off, -s * 0.72, off, s * 0.72, off + s * 0.78, 0);
  } else if (gift === 'pierce') {
    // An arrow: it flies on through.
    g.lineStyle(lw * 1.2, colour, 1);
    g.lineBetween(-s * 0.95, 0, s * 0.35, 0);
    g.fillTriangle(s * 0.2, -s * 0.5, s * 0.2, s * 0.5, s, 0);
    g.lineStyle(lw * 0.9, colour, 1);
    for (const dy of [-1, 1]) g.lineBetween(-s * 0.75, 0, -s * 0.98, dy * s * 0.38);
    g.lineBetween(-s * 0.55, 0, -s * 0.75, -s * 0.38);
    g.lineBetween(-s * 0.55, 0, -s * 0.75, s * 0.38);
  } else if (gift === 'ricochet') {
    // A bounce off a floor, the arrowhead along the way out.
    const p0 = { x: -s * 0.95, y: -s * 0.55 };
    const p1 = { x: -s * 0.2, y: s * 0.45 };
    const p2 = { x: s * 0.45, y: -s * 0.35 };
    g.lineStyle(lw * 1.15, colour, 1);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.lineTo(p2.x, p2.y);
    g.strokePath();
    const a = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const tip = { x: p2.x + Math.cos(a) * s * 0.45, y: p2.y + Math.sin(a) * s * 0.45 };
    const side = (k: number): { x: number; y: number } => ({
      x: p2.x + Math.cos(a + k) * s * 0.32,
      y: p2.y + Math.sin(a + k) * s * 0.32,
    });
    const l = side(Math.PI / 2);
    const r = side(-Math.PI / 2);
    g.fillTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
    g.fillRoundedRect(-s * 0.7, s * 0.7, s * 1.0, lw * 0.9, lw * 0.4);
  } else {
    // Reach: rings running out.
    g.fillCircle(0, 0, s * 0.26);
    g.strokeCircle(0, 0, s * 0.6);
    g.strokeCircle(0, 0, s * 0.95);
  }
}

/** A power's disc: Ink outline, gold ring `ringW` wide, a Water Blue face with a lighter top, the glyph with an Ink shadow. */
function drawDisc(g: Phaser.GameObjects.Graphics, gift: LevelGift, r: number, ringW: number): void {
  const ink = Math.max(2, r * 0.07);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, r);
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillCircle(0, 0, r - ink);
  const face = r - ink - ringW;
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, face + ink * 0.6);
  g.fillStyle(COLOUR.waterBlue, 1);
  g.fillCircle(0, 0, face);
  g.fillStyle(COLOUR.cloud, 0.22);
  g.fillEllipse(0, -face * 0.42, face * 1.3, face * 0.7);
  const s = face * 0.6;
  g.translateCanvas(Math.max(1.5, s * 0.08), Math.max(2, s * 0.12));
  drawGlyph(g, gift, s, COLOUR.ink);
  g.translateCanvas(-Math.max(1.5, s * 0.08), -Math.max(2, s * 0.12));
  drawGlyph(g, gift, s, COLOUR.cloud);
}

/** A power's icon of radius `r` (the bar's end, the row, the big one: the ring scales with it). */
export function giftKey(scene: Phaser.Scene, gift: LevelGift, r: number): string {
  const key = `lvl_gift2_${gift}_${Math.round(r)}`;
  bakeGraphics(scene, key, r + 1, (g) => drawDisc(g, gift, r, Math.max(2.5, r * 0.13)));
  return key;
}

/** The rays behind the big icon: `n` soft gold wedges reaching `r`. */
export function raysKey(scene: Phaser.Scene, r: number, n: number): string {
  const key = `lvl_rays_${Math.round(r)}_${n}`;
  bakeGraphics(scene, key, r, (g) => {
    for (let i = 6; i > 0; i--) {
      g.fillStyle(COLOUR.ink, 0.07);
      g.fillCircle(0, 0, r * (0.3 + i * 0.09));
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const da = (Math.PI / n) * 0.55;
      g.fillStyle(COLOUR.sunnyGold, i % 2 === 0 ? 0.6 : 0.36);
      g.fillTriangle(
        0,
        0,
        Math.cos(a - da) * r,
        Math.sin(a - da) * r,
        Math.cos(a + da) * r,
        Math.sin(a + da) * r,
      );
    }
    for (let i = 4; i > 0; i--) {
      g.fillStyle(COLOUR.cloud, 0.12);
      g.fillCircle(0, 0, r * (0.18 + i * 0.07));
    }
  });
  return key;
}

/** A thick soft ring of water of radius `r` (the wash runs out as it swells). */
export function washRingKey(scene: Phaser.Scene, r: number): string {
  const key = `lvl_washring_${Math.round(r)}`;
  bakeGraphics(scene, key, r + 2, (g) => {
    for (let i = 0; i < 6; i++) {
      g.lineStyle(r * 0.05, i < 2 ? COLOUR.cloud : COLOUR.waterBlue, 0.3 + i * 0.1);
      g.strokeCircle(0, 0, r - i * r * 0.035);
    }
  });
  return key;
}

/** The count's little plate on an icon of the row: a pink disc with an Ink rim, radius `r`. */
export function countKey(scene: Phaser.Scene, r: number): string {
  const key = `lvl_count_${Math.round(r)}`;
  bakeGraphics(scene, key, r + 1, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillCircle(0, 0, r - 2);
  });
  return key;
}
