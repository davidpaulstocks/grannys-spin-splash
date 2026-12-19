/**
 * The baked pictures of the archery target and its fx: the target itself (stand shadow, five
 * concentric rings with thin ink lines, a chair silhouette faintly over them, the gold bullseye on
 * top), a plain ring, a sparkle and the three toast icons. Each is made once per size.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { TARGET_EDGES, TARGET_LOOK as L } from './bullseye.data';
import type { BullseyeZone } from './bullseyeRules';

const RING_COLOURS = [
  COLOUR.cloud,
  COLOUR.ink,
  COLOUR.waterBlue,
  COLOUR.heatOrange,
  COLOUR.sunnyGold,
] as const;

/** The baked target's key for a radius. */
export function targetKey(radius: number): string {
  return `bullseye-target|${Math.round(radius)}`;
}

/** Bakes the target (once per radius) and returns its key; the picture is centred on the target. */
export function bakeTarget(scene: Phaser.Scene, radius: number): string {
  const r = Math.round(radius);
  const key = targetKey(r);
  bakeGraphics(scene, key, r * (1 + L.shadowH + 0.3) + L.pad, (g) => {
    g.fillStyle(COLOUR.ink, L.shadowAlpha);
    g.fillEllipse(0, r * L.shadowDrop, r * L.shadowW, r * L.shadowH);
    TARGET_EDGES.forEach((edge, i) => {
      g.fillStyle(RING_COLOURS[i] ?? COLOUR.cloud, 1).fillCircle(0, 0, r * edge);
      g.lineStyle(i === 0 ? L.outline : L.ringOutline, COLOUR.ink, 1).strokeCircle(0, 0, r * edge);
    });
    chair(g, r);
    const eye = r * (TARGET_EDGES[TARGET_EDGES.length - 1] ?? 0.18);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, eye);
    g.lineStyle(L.ringOutline, COLOUR.ink, 1).strokeCircle(0, 0, eye);
  });
  return key;
}

/** A chair seen from the front, faint over the rings (back, seat, legs). */
function chair(g: Phaser.GameObjects.Graphics, r: number): void {
  const u = r * 0.5;
  g.fillStyle(COLOUR.ink, L.chairAlpha);
  g.fillRoundedRect(-u * 0.5, -u * 1.05, u, u * 1.05, u * 0.12);
  g.fillRoundedRect(-u * 0.62, -u * 0.05, u * 1.24, u * 0.22, u * 0.08);
  g.fillRect(-u * 0.55, u * 0.15, u * 0.14, u * 0.8);
  g.fillRect(u * 0.41, u * 0.15, u * 0.14, u * 0.8);
}

/** A plain ring (stroke only), `radius` across, in a colour; returns the key. */
export function bakeRing(scene: Phaser.Scene, radius: number, px: number, colour: number): string {
  const r = Math.round(radius);
  const key = `bullseye-ring|${r}|${px}|${colour}`;
  bakeGraphics(scene, key, r + px + L.pad, (g) => {
    g.lineStyle(px + 3, COLOUR.ink, 0.5).strokeCircle(0, 0, r);
    g.lineStyle(px, colour, 1).strokeCircle(0, 0, r);
  });
  return key;
}

/** A four-point gold sparkle of `radius`; returns the key. */
export function bakeSpark(scene: Phaser.Scene, radius: number): string {
  const r = Math.max(6, Math.round(radius));
  const key = `bullseye-spark|${r}`;
  bakeGraphics(scene, key, r + L.pad, (g) => {
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i - Math.PI / 2;
      const len = i % 2 === 0 ? r : r * 0.28;
      pts.push({ x: Math.cos(a) * len, y: Math.sin(a) * len } as Phaser.Math.Vector2);
    }
    g.fillStyle(COLOUR.cloud, 1).fillPoints(pts, true);
    g.lineStyle(2, COLOUR.sunnyGold, 1).strokePoints(pts, true);
  });
  return key;
}

/** The toast's small icon for a zone: a gold star, a two-ring target, a single ring. */
export function bakeZoneIcon(scene: Phaser.Scene, zone: BullseyeZone, radius: number): string {
  const r = Math.round(radius);
  const key = `bullseye-icon|${zone}|${r}`;
  bakeGraphics(scene, key, r + L.pad, (g) => {
    if (zone === 'bullseye') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const len = i % 2 === 0 ? r : r * 0.45;
        pts.push({ x: Math.cos(a) * len, y: Math.sin(a) * len });
      }
      g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts as Phaser.Math.Vector2[], true);
      g.lineStyle(3, COLOUR.ink, 1).strokePoints(pts as Phaser.Math.Vector2[], true);
      return;
    }
    const rings: readonly (readonly [number, number])[] =
      zone === 'great'
        ? [
            [1, COLOUR.waterBlue],
            [0.5, COLOUR.heatOrange],
          ]
        : [[1, COLOUR.cloud]];
    for (const [share, colour] of rings) {
      g.fillStyle(colour, 1).fillCircle(0, 0, r * share);
      g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, r * share);
    }
  });
  return key;
}
