/**
 * Granny's bloomers, drawn once into a texture: a washing line with two clothes pegs and a pair of
 * big cream bloomers with pink spots, frilly leg ends and a gathered waist, hanging from the line.
 * The picture's top middle is where it hangs from.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { BLOOMERS_HALF_H_PX, BLOOMERS_HALF_W_PX, BLOOMERS_PALETTE as P } from './enemy.data';

export const BLOOMERS_KEY = 'enemy_bloomers';

const OUT = 5;
/** The picture is square (the bake is), so the pair is drawn from the top. */
const TOP = -BLOOMERS_HALF_H_PX + 18;

function legPair(g: Phaser.GameObjects.Graphics, grow: number, colour: number): void {
  g.fillStyle(colour, 1);
  // Waist, two wide legs and the crotch between them.
  g.fillRoundedRect(-98 - grow, TOP + 22 - grow, 196 + grow * 2, 44 + grow * 2, 20);
  g.fillRoundedRect(-112 - grow, TOP + 50 - grow, 108 + grow * 2, 150 + grow * 2, 40);
  g.fillRoundedRect(4 - grow, TOP + 50 - grow, 108 + grow * 2, 150 + grow * 2, 40);
  g.fillTriangle(-6 - grow, TOP + 50, 6 + grow, TOP + 50, 0, TOP + 120 + grow);
  // Frilled leg ends: a row of scallops.
  for (let i = 0; i < 5; i++) {
    g.fillCircle(-104 + i * 20, TOP + 200, 14 + grow);
    g.fillCircle(14 + i * 20, TOP + 200, 14 + grow);
  }
}

/** Bakes the bloomers if they have not been baked; returns the texture's key. */
export function bakeBloomers(scene: Phaser.Scene): string {
  bakeGraphics(scene, BLOOMERS_KEY, BLOOMERS_HALF_W_PX, (g) => {
    // The line, sagging a little between the pegs.
    g.lineStyle(7, COLOUR.ink, 1);
    g.beginPath();
    g.moveTo(-BLOOMERS_HALF_W_PX, TOP - 6);
    g.lineTo(-90, TOP + 6);
    g.lineTo(90, TOP + 6);
    g.lineTo(BLOOMERS_HALF_W_PX, TOP - 6);
    g.strokePath();
    g.lineStyle(3, COLOUR.cloud, 0.7);
    g.beginPath();
    g.moveTo(-BLOOMERS_HALF_W_PX, TOP - 8);
    g.lineTo(BLOOMERS_HALF_W_PX, TOP - 8);
    g.strokePath();
    legPair(g, OUT, COLOUR.ink);
    legPair(g, 0, P.cloth);
    // Shade down the inner sides and under the frills.
    g.fillStyle(P.shade, 0.8);
    g.fillRoundedRect(-14, TOP + 70, 28, 120, 12);
    for (let i = 0; i < 5; i++) {
      g.fillCircle(-104 + i * 20, TOP + 208, 8);
      g.fillCircle(14 + i * 20, TOP + 208, 8);
    }
    // Pink polka dots.
    g.fillStyle(P.dots, 1);
    const dots: readonly (readonly [number, number])[] = [
      [-70, 40],
      [-20, 40],
      [30, 40],
      [80, 40],
      [-76, 90],
      [-36, 120],
      [-72, 150],
      [-30, 170],
      [34, 100],
      [76, 90],
      [66, 150],
      [24, 172],
    ];
    for (const [x, y] of dots) g.fillCircle(x, TOP + y, 11);
    // Gathered waist: a darker band with stitches.
    g.lineStyle(3, P.shade, 1);
    for (let i = -4; i <= 4; i++) {
      g.lineBetween(i * 20, TOP + 26, i * 20, TOP + 60);
    }
    // The pegs.
    for (const x of [-72, 72]) {
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(x - 14, TOP - 22, 28, 50, 6);
      g.fillStyle(P.peg, 1);
      g.fillRoundedRect(x - 10, TOP - 18, 20, 42, 5);
      g.fillStyle(COLOUR.cloud, 0.6);
      g.fillRect(x - 6, TOP - 14, 4, 24);
    }
  });
  return BLOOMERS_KEY;
}
