/**
 * The "it lands here" sign, drawn once into a texture by each owner: a fat arrow pointing down at the
pot, in the danger colour with a thick ink outline, a cream highlight and a soft shadow. It replaced
 * a circle with a "!" in it, which a child who cannot read took for nothing in particular
 * (docs/CARNIVAL_LEGIBILITY_2026-12-24.md). Drawn around (0, 0), its tip at about (0, 38).
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';

/** Half the texture's size the arrow needs, px. */
export const DANGER_ARROW_HALF = 46;

function arrow(g: Phaser.GameObjects.Graphics, grow: number, dx: number, dy: number): void {
  g.beginPath();
  g.moveTo(dx - 15 - grow, dy - 38 - grow);
  g.lineTo(dx + 15 + grow, dy - 38 - grow);
  g.lineTo(dx + 15 + grow, dy - 2);
  g.lineTo(dx + 34 + grow * 1.6, dy - 2);
  g.lineTo(dx, dy + 38 + grow * 1.6);
  g.lineTo(dx - 34 - grow * 1.6, dy - 2);
  g.lineTo(dx - 15 - grow, dy - 2);
  g.closePath();
  g.fillPath();
}

/** Draws the arrow in `colour`. */
export function drawDangerArrow(g: Phaser.GameObjects.Graphics, colour: number): void {
  g.fillStyle(COLOUR.ink, 0.28);
  arrow(g, 5, 3, 5);
  g.fillStyle(COLOUR.ink, 1);
  arrow(g, 5, 0, 0);
  g.fillStyle(colour, 1);
  arrow(g, 0, 0, 0);
  // A cream highlight down the shaft's left side.
  g.fillStyle(0xfff4d6, 0.75).fillRoundedRect(-11, -34, 7, 28, 3);
}
