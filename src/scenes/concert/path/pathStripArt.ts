/**
 * The path strip's pictures, each drawn once into a texture (nothing is redrawn while the Concert
 * plays): the pips, the mini bus, the glow, the "1 more" arrow, a spark, the dotted road, the
 * Gold Record's stand-in and a silhouette for each kind of prize (made in Ink with a Cloud rim,
 * so it reads over any backdrop).
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import type { PrizeKind } from '../prizePath.data';
import { STRIP } from './path.data';

/** The baked textures' keys. */
export const PATH_ART = {
  pipEmpty: 'path-pip-empty',
  pipFilled: 'path-pip-filled',
  pipFree: 'path-pip-free',
  bus: 'path-bus',
  halo: 'path-halo',
  arrow: 'path-arrow',
  spark: 'path-spark',
  record: 'path-record',
  ring: 'path-ring',
  icon: (kind: PrizeKind): string => `path-icon-${kind}`,
  road: (width: number): string => `path-road-${Math.round(width)}`,
} as const;

/** The size every pip is drawn at; the strip scales it down. */
const PIP_DRAW = 52;
const OUTLINE = 3;
const ICON_DRAW = 48;
const RIM = 5;
const HALO_RADIUS = 60;
const ARROW_W = 30;
const ARROW_H = 34;
const SPARK_RADIUS = 14;
const RECORD_RADIUS = 60;
const DOT = 3;
const DOT_GAP = 9;
const RING_RADIUS = 100;
const RING_STROKE = 10;

/** The pip's body: Cloud (empty), Sunny Gold with a broken padlock (filled) or Mint Green with a heart (the free first step). */
function bakePip(
  scene: Phaser.Scene,
  key: string,
  fill: number,
  symbol: 'none' | 'lock' | 'heart',
): void {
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
    } else if (symbol === 'heart') {
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(-6, -3, 7).fillCircle(6, -3, 7);
      g.fillTriangle(-12.5, 0, 12.5, 0, 0, 14);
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

/** The glow behind a record that is one pip from a prize: rings of gold fading outward. */
function bakeHalo(scene: Phaser.Scene): void {
  bakeGraphics(scene, PATH_ART.halo, HALO_RADIUS, (g) => {
    for (let i = 6; i >= 1; i--) {
      g.fillStyle(COLOUR.sunnyGold, 0.1 + (6 - i) * 0.05).fillCircle(0, 0, (HALO_RADIUS * i) / 6);
    }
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

/** A gold disc, the stand-in for the painted Gold Record: grooves, a label and a spindle hole. */
function bakeRecord(scene: Phaser.Scene): void {
  bakeGraphics(scene, PATH_ART.record, RECORD_RADIUS + 3, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, RECORD_RADIUS);
    g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, RECORD_RADIUS);
    g.lineStyle(2, shade(COLOUR.sunnyGold, 0.75), 1);
    for (const f of [0.85, 0.7, 0.55]) g.strokeCircle(0, 0, RECORD_RADIUS * f);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.8), 1).fillCircle(0, 0, RECORD_RADIUS * 0.32);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, RECORD_RADIUS * 0.06);
  });
}

/** A thick white ring, tinted by rarity behind the record in the reveal. */
function bakeRing(scene: Phaser.Scene): void {
  bakeGraphics(scene, PATH_ART.ring, RING_RADIUS + RING_STROKE, (g) => {
    g.lineStyle(RING_STROKE, 0xffffff, 1).strokeCircle(0, 0, RING_RADIUS);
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

/** One prize's shape, drawn twice: the Cloud rim first (thick), then the Ink body over it. */
function drawIcon(g: Phaser.GameObjects.Graphics, kind: PrizeKind, ink: boolean): void {
  const colour = ink ? COLOUR.ink : COLOUR.cloud;
  const rim = ink ? 0 : RIM;
  g.fillStyle(colour, 1);
  g.lineStyle(rim, colour, 1);
  const fillRound = (x: number, y: number, w: number, h: number, r: number): void => {
    g.fillRoundedRect(x, y, w, h, r);
    if (rim > 0) g.strokeRoundedRect(x, y, w, h, r);
  };
  const disc = (x: number, y: number, r: number): void => {
    g.fillCircle(x, y, r);
    if (rim > 0) g.strokeCircle(x, y, r);
  };
  if (kind === 'blaster') {
    fillRound(-20, -8, 34, 16, 5);
    fillRound(12, -5, 12, 10, 3);
    fillRound(-14, 6, 10, 16, 3);
    fillRound(-22, -14, 14, 8, 3);
  } else if (kind === 'paint') {
    disc(0, 6, 14);
    g.fillTriangle(-12, 0, 12, 0, 0, -22);
    if (rim > 0) g.strokeTriangle(-12, 0, 12, 0, 0, -22);
  } else if (kind === 'granny') {
    disc(0, -4, 12);
    disc(0, -18, 7);
    fillRound(-16, 8, 32, 16, 8);
  } else if (kind === 'golden') {
    disc(0, 0, 20);
    if (ink) g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 6);
  } else {
    disc(-6, 8, 12);
    disc(8, 2, 12);
    disc(-2, -10, 12);
  }
}

/** Bakes every picture the strip and the reveal use (nothing is redone for those already made). */
export function bakePathArt(scene: Phaser.Scene): void {
  bakePip(scene, PATH_ART.pipEmpty, COLOUR.cloud, 'none');
  bakePip(scene, PATH_ART.pipFilled, COLOUR.sunnyGold, 'lock');
  bakePip(scene, PATH_ART.pipFree, COLOUR.mintGreen, 'heart');
  bakeBus(scene);
  bakeSpark(scene);
  bakeHalo(scene);
  bakeArrow(scene);
  bakeRecord(scene);
  bakeRing(scene);
  for (const kind of ['blaster', 'paint', 'granny', 'golden', 'coins'] as const) {
    bakeGraphics(scene, PATH_ART.icon(kind), ICON_DRAW / 2, (g) => {
      drawIcon(g, kind, false);
      drawIcon(g, kind, true);
    });
  }
}
