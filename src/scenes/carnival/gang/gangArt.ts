/** The gang's two marks, baked once: one thick Ink V brow (cross, never red-eyed or scary) and a purple neckerchief with a pumpkin patch. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { BROW_R, GANG_COLOURS, GANG_SETS, SCARF_R, type GangColours } from './gang.data';

/** The baked picture keys of a place's two marks (the Garden's keep their first names). */
export const gangArtKeys = (place: string): { brow: string; scarf: string } =>
  place === 'garden'
    ? { brow: 'gang_brow', scarf: 'gang_scarf' }
    : { brow: `gang_brow_${place}`, scarf: `gang_scarf_${place}` };

export const GANG_ART = gangArtKeys('garden');

function drawBrow(g: Phaser.GameObjects.Graphics, c: GangColours): void {
  // Two heavy bars, their inner ends low: one thick V over the eyes. A pale rim keeps it readable on a dark body.
  for (const s of [-1, 1]) {
    g.lineStyle(21, c.edge, 0.9).lineBetween(s * 54, -17, s * 6, 12);
    g.lineStyle(15, c.brow, 1).lineBetween(s * 54, -17, s * 6, 12);
    g.fillStyle(c.brow, 1)
      .fillCircle(s * 54, -17, 7.5)
      .fillCircle(s * 6, 12, 7.5);
  }
}

function drawScarf(g: Phaser.GameObjects.Graphics, c: GangColours): void {
  if (c.kit === 'bowtie') return drawBowtie(g, c);
  g.fillStyle(c.brow, 1).fillTriangle(-42, -20, 42, -20, 0, 40);
  g.fillStyle(c.cloth, 1).fillTriangle(-35, -14, 35, -14, 0, 31);
  // The pumpkin patch on the point, and the knot at the neck.
  g.fillStyle(c.brow, 1).fillCircle(0, 8, 11);
  g.fillStyle(c.patch, 1).fillCircle(0, 8, 8.5);
  g.fillStyle(c.cloth, 1).fillCircle(-27, -16, 7).fillCircle(27, -16, 7);
  g.lineStyle(3, c.brow, 1).strokeCircle(-27, -16, 7).strokeCircle(27, -16, 7);
}

/** Ringmaster Grimm's own: a bow tie, two points and a gold star at the knot, in the same bounds as the neckerchief. */
function drawBowtie(g: Phaser.GameObjects.Graphics, c: GangColours): void {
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
export function bakeGangArt(scene: Phaser.Scene, place = 'garden'): void {
  const c = (Object.hasOwn(GANG_SETS, place) ? GANG_SETS[place]?.colours : undefined) ?? GANG_COLOURS;
  const k = gangArtKeys(place);
  bakeGraphics(scene, k.brow, BROW_R, (g) => drawBrow(g, c));
  bakeGraphics(scene, k.scarf, SCARF_R, (g) => drawScarf(g, c));
}
