/** The rails' track, baked once each (utils/bake.ts): a thin rail with a pulley at each end and carnival bunting, straight or oval. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { TRACK } from './rails.data';
import type { RailPath } from './railRules';

const FLAG_COLOURS = [COLOUR.grannyPink, COLOUR.waterBlue, COLOUR.sunnyGold, COLOUR.mintGreen];
const DROP_MARGIN = 10;

function pulley(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillCircle(x, y, TRACK.pulleyR);
  g.lineStyle(4, COLOUR.ink, 1);
  g.strokeCircle(x, y, TRACK.pulleyR);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(x, y, 4);
}

/** A flag with its base on (x, y) and its point at (x + nx * drop, y + ny * drop). */
function flag(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  tx: number,
  ty: number,
  i: number,
): void {
  const half = TRACK.flag / 2;
  g.fillStyle(FLAG_COLOURS[i % FLAG_COLOURS.length] ?? COLOUR.sunnyGold, 1);
  g.lineStyle(2, COLOUR.ink, 1);
  // The base runs along the tangent (tx, ty); the point hangs along its normal.
  const nx = -ty;
  const ny = tx;
  const ax = x - tx * half;
  const ay = y - ty * half;
  const bx = x + tx * half;
  const by = y + ty * half;
  const px = x + nx * TRACK.drop;
  const py = y + ny * TRACK.drop;
  g.fillTriangle(ax, ay, bx, by, px, py);
  g.strokeTriangle(ax, ay, bx, by, px, py);
}

/** The key of a straight rail's picture, `length` px long (drawn flat, then turned in place). */
export function lineKey(length: number): string {
  return `rail-line-${Math.round(length / 8) * 8}`;
}

/** The key of an oval rail's picture. */
export function ovalKey(rx: number, ry: number): string {
  return `rail-oval-${Math.round(rx / 8) * 8}x${Math.round(ry / 8) * 8}`;
}

/** Bakes (once) and returns the key of the track picture for `path`. */
export function bakeTrack(scene: Phaser.Scene, path: RailPath): string {
  if (path.kind === 'line') {
    const len = Math.round(Math.hypot(path.b.x - path.a.x, path.b.y - path.a.y) / 8) * 8;
    const key = lineKey(len);
    const half = len / 2;
    bakeGraphicsRect(
      scene,
      key,
      half + TRACK.pulleyR + 6,
      TRACK.drop + DROP_MARGIN + TRACK.pulleyR,
      (g) => {
        g.lineStyle(TRACK.outer, COLOUR.ink, TRACK.shadowAlpha);
        g.lineBetween(-half + 3, 4, half + 3, 4);
        g.lineStyle(TRACK.outer, COLOUR.ink, 1);
        g.lineBetween(-half, 0, half, 0);
        g.lineStyle(TRACK.inner, COLOUR.cloud, 1);
        g.lineBetween(-half, 0, half, 0);
        let i = 0;
        for (let x = -half + TRACK.gap / 2; x < half; x += TRACK.gap) flag(g, x, 2, 1, 0, i++);
        pulley(g, -half, 0);
        pulley(g, half, 0);
      },
    );
    return key;
  }
  const key = ovalKey(path.rx, path.ry);
  const outerX = Math.round(path.rx / 8) * 8;
  const outerY = Math.round(path.ry / 8) * 8;
  bakeGraphicsRect(scene, key, outerX + TRACK.drop + 16, outerY + TRACK.drop + 16, (g) => {
    g.lineStyle(TRACK.outer, COLOUR.ink, 1);
    g.strokeEllipse(0, 0, outerX * 2, outerY * 2);
    g.lineStyle(TRACK.inner, COLOUR.cloud, 1);
    g.strokeEllipse(0, 0, outerX * 2, outerY * 2);
    for (let i = 0; i < TRACK.ovalFlags; i++) {
      const a = (i / TRACK.ovalFlags) * Math.PI * 2;
      const tx = -Math.sin(a) * outerX;
      const ty = Math.cos(a) * outerY;
      const m = Math.hypot(tx, ty) || 1;
      // The flags hang to the outside: the normal (-ty, tx) of a counter-clockwise tangent points inward, so turn it.
      flag(g, Math.cos(a) * outerX, Math.sin(a) * outerY, -tx / m, -ty / m, i);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      pulley(g, Math.cos(a) * outerX, Math.sin(a) * outerY);
    }
  });
  return key;
}
