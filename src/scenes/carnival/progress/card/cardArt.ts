/**
 * The map card's baked pictures for the win (no download): Granny's flag (a pink pennant with a water
 * drop on a pole) and a star stamped on a freed place, gold for a star won and pale for one missed.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

export const CARD_ART = {
  flag: 'card-flag',
  star: 'card-star',
  starPale: 'card-star-pale',
} as const;

/** The size the pictures are baked at, logical px (scaled to the card). */
export const CARD_ART_PX = { flag: 64, star: 40 } as const;

function starPts(r: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.48;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr + r * 0.06 });
  }
  return pts;
}

/** Bakes the flag and both stars (idempotent). */
export function bakeCardArt(scene: Phaser.Scene): void {
  const f = CARD_ART_PX.flag / 2;
  bakeGraphics(scene, CARD_ART.flag, f + 4, (g) => {
    // The pole stands on the place (the picture's bottom middle); the pennant flies to the right.
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-6, -f, 8, f * 2, 3);
    g.fillStyle(COLOUR.cloud, 1).fillRect(-4, -f + 2, 4, f * 2 - 4);
    const pennant = (grow: number, colour: number): void => {
      g.fillStyle(colour, 1).fillTriangle(
        -2,
        -f + 2 - grow,
        -2,
        -f + 30 + grow,
        f - 2 + grow,
        -f + 16,
      );
    };
    pennant(3, COLOUR.ink);
    pennant(0, COLOUR.grannyPink);
    // The drop.
    g.fillStyle(COLOUR.ink, 1)
      .fillCircle(10, -f + 18, 6.5)
      .fillTriangle(4, -f + 16, 16, -f + 16, 10, -f + 6);
    g.fillStyle(COLOUR.waterBlue, 1)
      .fillCircle(10, -f + 18, 4.5)
      .fillTriangle(6, -f + 17, 14, -f + 17, 10, -f + 9);
    g.fillStyle(COLOUR.ink, 0.35).fillEllipse(-2, f - 2, 18, 6);
  });
  const s = CARD_ART_PX.star / 2;
  bakeGraphics(scene, CARD_ART.star, s + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(s + 1), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(starPts(s - 3), true);
    g.fillStyle(0xffffff, 0.55).fillEllipse(-s * 0.25, -s * 0.2, s * 0.4, s * 0.22);
  });
  bakeGraphics(scene, CARD_ART.starPale, s + 3, (g) => {
    g.fillStyle(COLOUR.ink, 0.6).fillPoints(starPts(s + 1), true);
    g.fillStyle(COLOUR.cloud, 1).fillPoints(starPts(s - 3), true);
  });
}
