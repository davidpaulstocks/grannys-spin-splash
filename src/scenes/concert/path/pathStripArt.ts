/**
 * The path strip's pictures, each drawn once into a texture (nothing is redrawn while the Concert
 * plays): the pips, the mini bus, the "1 more" arrow, a spark and the dotted road.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { STRIP } from './path.data';

/** The baked textures' keys. */
export const PATH_ART = {
  pipEmpty: 'path-pip-empty',
  pipFilled: 'path-pip-filled',
  bus: 'path-bus',
  arrow: 'path-arrow',
  spark: 'path-spark',
  road: (width: number): string => `path-road-${Math.round(width)}`,
} as const;

/** The size every pip is drawn at; the strip scales it down. */
const PIP_DRAW = 52;
const OUTLINE = 3;
const ARROW_W = 30;
const ARROW_H = 34;
const SPARK_RADIUS = 14;
const DOT = 3;
const DOT_GAP = 9;

/** The pip's body: Cloud (empty) or Sunny Gold with a broken padlock (filled). */
function bakePip(scene: Phaser.Scene, key: string, fill: number, symbol: 'none' | 'lock'): void {
  const r = PIP_DRAW / 2 - OUTLINE;
  bakeGraphics(scene, key, PIP_DRAW / 2, (g) => {
    g.fillStyle(fill, 1).fillCircle(0, 0, r);
    g.lineStyle(OUTLINE, COLOUR.ink, 1).strokeCircle(0, 0, r);
    if (symbol === 'lock') {
      // A padlock with its shackle swung open.
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-9, -2, 18, 14, 3);
      g.lineStyle(4, COLOUR.ink, 1);
      g.beginPath()
        .arc(-2, -4, 7, Math.PI, Math.PI * 2.1, false)
        .strokePath();
    }
  });
}

/** A mini tour bus: a long rounded body with windows and two wheels. */
function bakeBus(scene: Phaser.Scene): void {
  const w = STRIP.busWidth;
  const h = STRIP.busHeight;
  bakeGraphicsRect(scene, PATH_ART.bus, w / 2 + 2, h / 2 + 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-w / 2, -h / 2, w, h - 4, 5);
    g.lineStyle(2, COLOUR.ink, 1).strokeRoundedRect(-w / 2, -h / 2, w, h - 4, 5);
    g.fillStyle(COLOUR.waterBlue, 1);
    for (let i = 0; i < 3; i++) g.fillRect(-w / 2 + 5 + i * 10, -h / 2 + 3, 7, 5);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(-w / 4, h / 2 - 3, 3.5).fillCircle(w / 4, h / 2 - 3, 3.5);
  });
}

/** A Sunny Gold five-point star, for sparkles and the spark that flies to a pip. */
function bakeSpark(scene: Phaser.Scene): void {
  bakeGraphics(scene, PATH_ART.spark, SPARK_RADIUS + 2, (g) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? SPARK_RADIUS : SPARK_RADIUS * 0.38;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts, true);
    g.lineStyle(2, COLOUR.ink, 1).strokePoints(pts, true);
  });
}

/** The bouncing arrow over the last empty pip: gold, pointing down, outlined in Ink. */
function bakeArrow(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, PATH_ART.arrow, ARROW_W / 2 + 2, ARROW_H / 2 + 2, (g) => {
    const pts = [
      { x: -5, y: -ARROW_H / 2 },
      { x: 5, y: -ARROW_H / 2 },
      { x: 5, y: 2 },
      { x: ARROW_W / 2, y: 2 },
      { x: 0, y: ARROW_H / 2 },
      { x: -ARROW_W / 2, y: 2 },
      { x: -5, y: 2 },
    ];
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts, true);
    g.lineStyle(3, COLOUR.ink, 1).strokePoints(pts, true);
  });
}

/** A dotted road `width` px long, Soft Slate dots on nothing (the pips sit on it). */
export function bakeRoad(scene: Phaser.Scene, width: number): string {
  const key = PATH_ART.road(width);
  bakeGraphicsRect(scene, key, width / 2, DOT, (g) => {
    g.fillStyle(COLOUR.softSlate, 1);
    for (let x = -width / 2 + DOT; x < width / 2; x += DOT_GAP) g.fillCircle(x, 0, DOT);
  });
  return key;
}

/** Bakes every picture the strip and the reveal use (nothing is redone for those already made). */
export function bakePathArt(scene: Phaser.Scene): void {
  bakePip(scene, PATH_ART.pipEmpty, COLOUR.cloud, 'none');
  bakePip(scene, PATH_ART.pipFilled, COLOUR.sunnyGold, 'lock');
  bakeBus(scene);
  bakeSpark(scene);
  bakeArrow(scene);
}
