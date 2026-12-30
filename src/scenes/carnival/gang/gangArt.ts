/** The gang's two marks, baked once: one thick Ink V brow (cross, never red-eyed or scary) and a purple neckerchief with a pumpkin patch. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import type { GangMarkColours } from '../worlds/gangSets';
import { setOf } from '../worlds/gangSets';
import { BROW_R, GANG_COLOURS, SCARF_R } from './gang.data';

/** The texture keys of a place's marks (the Garden's keep their first names). */
export const gangArtKeys = (placeId: string): { brow: string; scarf: string } =>
  placeId === 'garden'
    ? { brow: 'gang_brow', scarf: 'gang_scarf' }
    : { brow: `gang_brow_${placeId}`, scarf: `gang_scarf_${placeId}` };

function drawBrow(g: Phaser.GameObjects.Graphics, GANG_COLOURS: GangMarkColours): void {
  // Two heavy bars, their inner ends low: one thick V over the eyes. A pale rim keeps it readable on a dark body.
  for (const s of [-1, 1]) {
    g.lineStyle(21, GANG_COLOURS.edge, 0.9).lineBetween(s * 54, -17, s * 6, 12);
    g.lineStyle(15, GANG_COLOURS.brow, 1).lineBetween(s * 54, -17, s * 6, 12);
    g.fillStyle(GANG_COLOURS.brow, 1)
      .fillCircle(s * 54, -17, 7.5)
      .fillCircle(s * 6, 12, 7.5);
  }
}

function drawScarf(g: Phaser.GameObjects.Graphics, GANG_COLOURS: GangMarkColours): void {
  if (GANG_COLOURS.kit === 'bowtie') return drawBowtie(g, GANG_COLOURS);
  g.fillStyle(GANG_COLOURS.brow, 1).fillTriangle(-42, -20, 42, -20, 0, 40);
  g.fillStyle(GANG_COLOURS.cloth, 1).fillTriangle(-35, -14, 35, -14, 0, 31);
  // The patch on the point (a round button, or a hex bolt), and the knot at the neck.
  if (GANG_COLOURS.hex) {
    const hex = (r: number): { x: number; y: number }[] =>
      Array.from({ length: 6 }, (_, i) => ({
        x: Math.cos((i * Math.PI) / 3) * r,
        y: 8 + Math.sin((i * Math.PI) / 3) * r,
      }));
    g.fillStyle(GANG_COLOURS.brow, 1).fillPoints(hex(12.5), true);
    g.fillStyle(GANG_COLOURS.patch, 1).fillPoints(hex(9.5), true);
    g.fillStyle(GANG_COLOURS.brow, 1).fillCircle(0, 8, 3.2);
  } else {
    g.fillStyle(GANG_COLOURS.brow, 1).fillCircle(0, 8, 11);
    g.fillStyle(GANG_COLOURS.patch, 1).fillCircle(0, 8, 8.5);
  }
  g.fillStyle(GANG_COLOURS.cloth, 1).fillCircle(-27, -16, 7).fillCircle(27, -16, 7);
  g.lineStyle(3, GANG_COLOURS.brow, 1).strokeCircle(-27, -16, 7).strokeCircle(27, -16, 7);
}

/** A bow tie, two points and a gold star at the knot, in the same bounds as the neckerchief. */
function drawBowtie(g: Phaser.GameObjects.Graphics, c: GangMarkColours): void {
  for (const s of [-1, 1]) {
    g.fillStyle(c.brow, 1).fillTriangle(s * 3, 2, s * 42, -22, s * 42, 26);
    g.fillStyle(c.cloth, 1).fillTriangle(s * 5, 2, s * 36, -15, s * 36, 19);
    g.lineStyle(2.5, c.edge, 0.55).lineBetween(s * 10, 2, s * 32, -8);
  }
  g.fillStyle(c.brow, 1).fillCircle(0, 2, 13);
  g.fillStyle(c.patch, 1).fillCircle(0, 2, 10);
  g.fillStyle(c.brow, 1).fillCircle(0, 2, 3.5);
}

/** Bakes both marks (idempotent). */
export function bakeGangArt(scene: Phaser.Scene, placeId = 'garden'): void {
  const colours = setOf(placeId)?.colours ?? GANG_COLOURS;
  const keys = gangArtKeys(placeId);
  bakeGraphics(scene, keys.brow, BROW_R, (g) => drawBrow(g, colours));
  bakeGraphics(scene, keys.scarf, SCARF_R, (g) => drawScarf(g, colours));
}
