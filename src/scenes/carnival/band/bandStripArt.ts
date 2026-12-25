/**
 * The whole-band strip's shapes, baked once (a Graphics object is traced again every frame it is on
 * screen): the face disc, the paler disc of a musician still ahead, the cage's bars in two halves (drawn
 * together over a caged face; flung apart when it is freed), the gold ring round the captive, and a
 * stand-in silhouette for a face whose picture has not arrived. All made at a 40 px radius and shown at
 * the strip's size.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const STRIP_ART = {
  disc: 'bstrip-disc',
  ghost: 'bstrip-ghost',
  barsL: 'bstrip-bars-l',
  barsR: 'bstrip-bars-r',
  ring: 'bstrip-ring',
  shadow: 'bstrip-shadow',
} as const;

/** The radius every shape here is made at. */
export const ART_R = 40;
const HALF = ART_R + 8;
const BAR = 0xb4b9cc;

/**
 * One half of a birdcage over a face, left (`side` -1) or right (1) of centre: two thin bars, its half
 * of the dome and of the tray, and (left half) the hoop. Few, thin bars, so the face behind still reads.
 */
function bars(g: Phaser.GameObjects.Graphics, side: -1 | 1): void {
  const r = ART_R;
  const domeY = -r * 0.18;
  const domeR = r * 0.74;
  const floor = r * 0.8;
  const xs = [0.26, 0.62].map((k) => side * k * r);
  const stroke = (w: number, colour: number): void => {
    g.lineStyle(w, colour, 1);
    for (const x of xs) {
      const yTop = domeY - Math.sqrt(Math.max(0, domeR * domeR - x * x));
      g.lineBetween(x, yTop, x, floor);
    }
    g.beginPath();
    g.arc(
      0,
      domeY,
      domeR,
      side < 0 ? Math.PI : Math.PI * 1.5,
      side < 0 ? Math.PI * 1.5 : Math.PI * 2,
      false,
    );
    g.strokePath();
    // The dome's sides run down to the tray.
    g.lineBetween(side * domeR, domeY, side * domeR, floor);
  };
  stroke(6, COLOUR.ink);
  stroke(3, BAR);
  // The tray it stands on.
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(side < 0 ? -r * 0.86 : 0, floor - 4, r * 0.86, 9, 4);
  g.fillStyle(BAR, 1).fillRoundedRect(side < 0 ? -r * 0.82 : 0, floor - 2, r * 0.82, 5, 2);
  if (side < 0) {
    const top = domeY - domeR;
    g.lineStyle(6, COLOUR.ink, 1).strokeCircle(0, top - 5, 5);
    g.lineStyle(3, BAR, 1).strokeCircle(0, top - 5, 5);
  }
}

/** Bakes the strip's shapes (idempotent). */
export function bakeStripArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, STRIP_ART.shadow, HALF, (g) => {
    g.fillStyle(COLOUR.ink, 0.32).fillCircle(0, 4, ART_R + 2);
  });
  bakeGraphics(scene, STRIP_ART.disc, HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, ART_R);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, ART_R - 5);
  });
  bakeGraphics(scene, STRIP_ART.ghost, HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, ART_R);
    g.fillStyle(0xdcd8e6, 1).fillCircle(0, 0, ART_R - 4);
  });
  bakeGraphics(scene, STRIP_ART.barsL, HALF, (g) => bars(g, -1));
  bakeGraphics(scene, STRIP_ART.barsR, HALF, (g) => bars(g, 1));
  bakeGraphics(scene, STRIP_ART.ring, HALF, (g) => {
    g.lineStyle(9, COLOUR.ink, 1).strokeCircle(0, 0, ART_R + 2);
    g.lineStyle(5, COLOUR.sunnyGold, 1).strokeCircle(0, 0, ART_R + 2);
  });
}

/** The display size of a baked shape for a face `face` px across. */
export function artScale(face: number): number {
  return face / (ART_R * 2);
}

/** The texture size (logical) a baked shape spans, so `setDisplaySize` can be given both sides. */
export const ART_SPAN = HALF * 2;
