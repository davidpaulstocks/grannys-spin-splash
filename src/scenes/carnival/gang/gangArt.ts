/** The gang's two marks, baked once: one thick Ink V brow (cross, never red-eyed or scary) and a purple neckerchief with a pumpkin patch. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { GANG_SETS, scarfKeyOf } from '../worlds/gangSets';
import { BROW_R, GANG_COLOURS, SCARF_R } from './gang.data';

export const GANG_ART = { brow: 'gang_brow', scarf: 'gang_scarf' } as const;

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

function drawScarf(g: Phaser.GameObjects.Graphics, c: typeof GANG_COLOURS = GANG_COLOURS): void {
  g.fillStyle(c.brow, 1).fillTriangle(-42, -20, 42, -20, 0, 40);
  g.fillStyle(c.cloth, 1).fillTriangle(-35, -14, 35, -14, 0, 31);
  // The pumpkin patch on the point, and the knot at the neck.
  g.fillStyle(c.brow, 1).fillCircle(0, 8, 11);
  g.fillStyle(c.patch, 1).fillCircle(0, 8, 8.5);
  g.fillStyle(c.cloth, 1).fillCircle(-27, -16, 7).fillCircle(27, -16, 7);
  g.lineStyle(3, c.brow, 1).strokeCircle(-27, -16, 7).strokeCircle(27, -16, 7);
}

/** Bakes both marks (idempotent). */
export function bakeGangArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, GANG_ART.brow, BROW_R, drawBrow);
  bakeGraphics(scene, GANG_ART.scarf, SCARF_R, drawScarf);
  // A place with its own colours has its own neckerchief.
  for (const [place, set] of Object.entries(GANG_SETS))
    if (place !== 'garden')
      bakeGraphics(scene, scarfKeyOf(place), SCARF_R, (g) => drawScarf(g, set.colours as typeof GANG_COLOURS));
}
