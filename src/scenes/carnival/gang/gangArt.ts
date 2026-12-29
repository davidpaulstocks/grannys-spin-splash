/** The gang's two marks, baked once: one thick Ink V brow (cross, never red-eyed or scary) and a purple neckerchief with a pumpkin patch. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { rowOf, type GangRow } from '../worlds/gangRows';
import { BROW_R, GANG_COLOURS, SCARF_R } from './gang.data';

export const GANG_ART = { brow: 'gang_brow', scarf: 'gang_scarf' } as const;

/** The texture keys of a place's marks: the brow is the same everywhere, the neckerchief is each gang's own (the Garden's keeps its old key). */
export const gangArtKeys = (place: string): { brow: string; scarf: string } =>
  place === 'garden' ? GANG_ART : { brow: GANG_ART.brow, scarf: `${GANG_ART.scarf}_${place}` };

function drawBrow(g: Phaser.GameObjects.Graphics): void {
  // Two heavy bars, their inner ends low: one thick V over the eyes. A pale rim keeps it readable on a dark body.
  for (const s of [-1, 1]) {
    g.lineStyle(21, GANG_COLOURS.edge, 0.9).lineBetween(s * 54, -17, s * 6, 12);
    g.lineStyle(15, GANG_COLOURS.brow, 1).lineBetween(s * 54, -17, s * 6, 12);
    g.fillStyle(GANG_COLOURS.brow, 1)
      .fillCircle(s * 54, -17, 7.5)
      .fillCircle(s * 6, 12, 7.5);
  }
}

function drawScarf(g: Phaser.GameObjects.Graphics, c: GangRow['colours']): void {
  g.fillStyle(GANG_COLOURS.brow, 1).fillTriangle(-42, -20, 42, -20, 0, 40);
  g.fillStyle(c.cloth, 1).fillTriangle(-35, -14, 35, -14, 0, 31);
  // The patch on the point (a round button, or a hex bolt), and the knot at the neck.
  if (c.hex) {
    const hex = (r: number): { x: number; y: number }[] =>
      Array.from({ length: 6 }, (_, i) => ({
        x: Math.cos((i * Math.PI) / 3) * r,
        y: 8 + Math.sin((i * Math.PI) / 3) * r,
      }));
    g.fillStyle(GANG_COLOURS.brow, 1).fillPoints(hex(12.5), true);
    g.fillStyle(c.patch, 1).fillPoints(hex(9.5), true);
    g.fillStyle(GANG_COLOURS.brow, 1).fillCircle(0, 8, 3.2);
  } else {
    g.fillStyle(GANG_COLOURS.brow, 1).fillCircle(0, 8, 11);
    g.fillStyle(c.patch, 1).fillCircle(0, 8, 8.5);
  }
  g.fillStyle(c.cloth, 1).fillCircle(-27, -16, 7).fillCircle(27, -16, 7);
  g.lineStyle(3, GANG_COLOURS.brow, 1).strokeCircle(-27, -16, 7).strokeCircle(27, -16, 7);
}

/** Bakes both marks of a place's gang (idempotent). */
export function bakeGangArt(scene: Phaser.Scene, place: string): void {
  const colours = rowOf(place)?.colours;
  if (!colours) return;
  const keys = gangArtKeys(place);
  bakeGraphics(scene, keys.brow, BROW_R, drawBrow);
  bakeGraphics(scene, keys.scarf, SCARF_R, (g) => drawScarf(g, colours));
}
