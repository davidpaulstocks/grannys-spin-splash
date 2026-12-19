/**
 * The pictures of the place-complete beat and the ride's strip, each drawn once in code and baked
 * into a texture (nothing here is a live Graphics): the medals (one colour per hero colour), the
 * confetti, the sketched silhouettes of places still ahead, the star, the pin on the next place,
 * the little bus that rides the strip, and the pills behind the badge and the coin tally.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { MEDAL_PALETTE, SIZE } from './complete.data';

/** The baked textures' keys. */
export const COMPLETE_ART = {
  medal: (name: (typeof MEDAL_PALETTE)[number]): string => `complete-medal-${name}`,
  confetti: (name: (typeof MEDAL_PALETTE)[number]): string => `complete-confetti-${name}`,
  silhouette: (kind: number): string => `complete-sil-${kind % SILHOUETTES}`,
  star: 'complete-star',
  pin: 'complete-pin',
  nowRing: 'complete-now-ring',
  goldRing: 'complete-gold-ring',
  padlock: 'complete-padlock',
  bus: 'complete-bus',
  badge: 'complete-badge',
  chip: 'complete-chip',
} as const;

/** How many different sketched silhouettes there are. */
export const SILHOUETTES = 4;

const OUTLINE = 4;
const STAR_POINTS = 5;
const STAR_INNER = 0.45;
const SIL_HALF = 28;
const PIN_HALF = 34;
const RING_HALF = 34;
const BUS_HALF = 20;
const LOCK_HALF = 16;
const CONFETTI_HALF = 9;
const RIBBON_SHADE = 0.78;
const INNER_SHADE = 1.18;
const SKETCH_LINE = 3;
const SKETCH_FILL_ALPHA = 0.35;

/** The points of a star centred on (0, 0) with outer radius `r`. */
function starPoints(r: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < STAR_POINTS * 2; i++) {
    const rad = i % 2 === 0 ? r : r * STAR_INNER;
    const a = -Math.PI / 2 + (i * Math.PI) / STAR_POINTS;
    pts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
  }
  return pts;
}

/** One sketched silhouette: a tower, a tent, a dome or a peak, in a pencil line. */
function drawSilhouette(g: Phaser.GameObjects.Graphics, kind: number): void {
  g.lineStyle(SKETCH_LINE, COLOUR.softSlate, 1);
  g.fillStyle(COLOUR.softSlate, SKETCH_FILL_ALPHA);
  const h = SIL_HALF - 4;
  const path = (pts: readonly (readonly [number, number])[]): void => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
    g.closePath();
    g.fillPath();
    g.strokePath();
  };
  switch (kind % SILHOUETTES) {
    case 0:
      path([
        [-h * 0.5, h],
        [-h * 0.5, -h * 0.4],
        [-h * 0.8, -h * 0.4],
        [0, -h],
        [h * 0.8, -h * 0.4],
        [h * 0.5, -h * 0.4],
        [h * 0.5, h],
      ]);
      break;
    case 1:
      path([
        [-h, h],
        [0, -h],
        [h, h],
      ]);
      break;
    case 2:
      g.fillCircle(0, h * 0.2, h * 0.8);
      g.strokeCircle(0, h * 0.2, h * 0.8);
      path([
        [-h, h],
        [-h, h * 0.2],
        [h, h * 0.2],
        [h, h],
      ]);
      break;
    default:
      path([
        [-h, h],
        [-h * 0.3, -h * 0.5],
        [0, -h * 0.1],
        [h * 0.4, -h],
        [h, h],
      ]);
  }
}

/** Bakes everything (does nothing for what already exists). */
export function bakeCompleteArt(scene: Phaser.Scene): void {
  for (const name of MEDAL_PALETTE) {
    const colour = COLOUR[name];
    bakeGraphics(scene, COMPLETE_ART.medal(name), SIZE.medalHalf, (g) => {
      // Ribbon tails behind the disc, a ringed disc with a star in the middle.
      g.fillStyle(shade(colour, RIBBON_SHADE), 1);
      g.lineStyle(OUTLINE, COLOUR.ink, 1);
      for (const dir of [-1, 1]) {
        g.beginPath();
        g.moveTo(dir * 12, 20);
        g.lineTo(dir * 44, 20);
        g.lineTo(dir * 36, 62);
        g.lineTo(dir * 24, 50);
        g.lineTo(dir * 12, 62);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(0, -6, 50);
      g.fillStyle(COLOUR.sunnyGold, 1);
      g.fillCircle(0, -6, 45);
      g.fillStyle(colour, 1);
      g.fillCircle(0, -6, 35);
      g.fillStyle(shade(colour, INNER_SHADE), 1);
      g.fillCircle(0, -6, 28);
      g.fillStyle(COLOUR.cloud, 1);
      g.lineStyle(3, COLOUR.ink, 1);
      g.fillPoints(
        starPoints(24).map((p) => ({ x: p.x, y: p.y - 6 })),
        true,
      );
      g.strokePoints(
        starPoints(24).map((p) => ({ x: p.x, y: p.y - 6 })),
        true,
      );
    });
    bakeGraphics(scene, COMPLETE_ART.confetti(name), CONFETTI_HALF, (g) => {
      g.fillStyle(colour, 1);
      g.fillRect(-CONFETTI_HALF, -CONFETTI_HALF / 2, CONFETTI_HALF * 2, CONFETTI_HALF);
    });
  }
  for (let kind = 0; kind < SILHOUETTES; kind++) {
    bakeGraphics(scene, COMPLETE_ART.silhouette(kind), SIL_HALF, (g) => drawSilhouette(g, kind));
  }
  bakeGraphics(scene, COMPLETE_ART.star, 30, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillPoints(starPoints(30), true);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillPoints(starPoints(23), true);
  });
  bakeGraphics(scene, COMPLETE_ART.pin, PIN_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, -8, 28);
    g.fillTriangle(-18, 8, 18, 8, 0, 32);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, -8, 23);
    g.fillTriangle(-14, 6, 14, 6, 0, 26);
  });
  bakeGraphics(scene, COMPLETE_ART.nowRing, RING_HALF, (g) => {
    g.lineStyle(OUTLINE + 2, COLOUR.ink, 1);
    g.strokeCircle(0, 0, RING_HALF - 6);
    g.lineStyle(OUTLINE, COLOUR.sunnyGold, 1);
    g.strokeCircle(0, 0, RING_HALF - 6);
  });
  bakeGraphics(scene, COMPLETE_ART.goldRing, RING_HALF, (g) => {
    g.lineStyle(OUTLINE + 4, COLOUR.ink, 1);
    g.strokeCircle(0, 0, RING_HALF - 4);
    g.lineStyle(OUTLINE, COLOUR.sunnyGold, 1);
    g.strokeCircle(0, 0, RING_HALF - 4);
  });
  bakeGraphics(scene, COMPLETE_ART.padlock, LOCK_HALF, (g) => {
    g.lineStyle(OUTLINE + 2, COLOUR.ink, 1);
    g.strokeCircle(0, -4, 7);
    g.lineStyle(3, COLOUR.sunnyGold, 1);
    g.strokeCircle(0, -4, 7);
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-11, -1, 22, 17, 4);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-8, 2, 16, 11, 3);
  });
  bakeGraphics(scene, COMPLETE_ART.bus, BUS_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-BUS_HALF, -BUS_HALF * 0.6, BUS_HALF * 2, BUS_HALF * 1.2, 8);
    g.fillStyle(COLOUR.heatOrange, 1);
    g.fillRoundedRect(-BUS_HALF + 3, -BUS_HALF * 0.6 + 3, BUS_HALF * 2 - 6, BUS_HALF * 1.2 - 6, 6);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRect(-BUS_HALF + 7, -4, 8, 8);
    g.fillRect(-3, -4, 8, 8);
    g.fillRect(BUS_HALF - 15, -4, 8, 8);
  });
  const pill = (key: string, w: number, h: number): void =>
    bakeGraphicsRect(scene, key, w / 2 + OUTLINE, h / 2 + OUTLINE, (g) => {
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(
        -w / 2 - OUTLINE,
        -h / 2 - OUTLINE,
        w + OUTLINE * 2,
        h + OUTLINE * 2,
        h / 2 + OUTLINE,
      );
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    });
  pill(COMPLETE_ART.badge, SIZE.badgeWidth, SIZE.badgeHeight);
  pill(COMPLETE_ART.chip, SIZE.chipWidth, SIZE.chipHeight);
}
