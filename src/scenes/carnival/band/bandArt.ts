/**
 * The Band's shapes, baked once (a Graphics object is traced again every frame it is on screen). A card's
 * rim, face, glow and spotlight are the pick cards' own (`pick/pickArt.ts`), so the two read as one set;
 * here are the rest: the face of a card not yet freed, the padlock badge, a rarity gem, the shiny star,
 * the instrument's plate, the power shield and the big card's sheen.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { drawLockIcon, drawStarIcon } from '../../../ui/icons';
import { bakePickArt, cardKeys } from '../pick/pickArt';
import { BAND_LOOK } from './band.data';

const RADIUS = 28;
const RIM_PX = 10;

export const BAND_LOCK = 'band-lock';
export const BAND_GEM = 'band-gem';
export const BAND_STAR = 'band-star';
export const BAND_PLATE = 'band-plate';
export const BAND_SHEEN = 'band-sheen';
const PLATE_R = 46;
const SHEEN = { w: 90, h: 900 } as const;

/** The keys of a card of `w` x `h`: the pick card's, and the locked face. */
export function bandCardKeys(
  w: number,
  h: number,
): { face: string; rim: string; glow: string; locked: string } {
  return { ...cardKeys(w, h), locked: `band-locked-${Math.round(w)}x${Math.round(h)}` };
}

/** Bakes a card of `w` x `h` and the shared pieces (idempotent). */
export function bakeBandCard(scene: Phaser.Scene, w: number, h: number): void {
  bakePickArt(scene, w, h);
  const k = bandCardKeys(w, h);
  const iw = w - RIM_PX * 2;
  const ih = h - RIM_PX * 2;
  // The face of a singer still caged: deep slate with a faint sheen and the same bottom band.
  bakeGraphicsRect(scene, k.locked, w / 2, h / 2, (g) => {
    g.fillStyle(BAND_LOOK.lockedFace, 1).fillRoundedRect(-iw / 2, -ih / 2, iw, ih, RADIUS - 6);
    g.fillStyle(0xffffff, 0.06).fillRoundedRect(-iw / 2 + 8, -ih / 2 + 6, iw - 16, ih * 0.16, 14);
    g.fillStyle(COLOUR.ink, 0.3).fillRoundedRect(
      -iw / 2 + 10,
      ih / 2 - 0.27 * ih,
      iw - 20,
      ih * 0.22,
      14,
    );
  });
  bakeShared(scene);
}

function bakeShared(scene: Phaser.Scene): void {
  bakeGraphics(scene, BAND_LOCK, 34, (g) => {
    g.fillStyle(COLOUR.ink, 0.45).fillCircle(0, 3, 31);
    g.fillStyle(COLOUR.softSlate, 1).fillCircle(0, 0, 30);
    g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, 30);
    g.translateCanvas(0, 1);
    drawLockIcon(g, 30, COLOUR.cloud);
  });
  // A gem: white (tinted to the rarity) on an Ink outline, with a bright facet.
  bakeGraphics(scene, BAND_GEM, 16, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(diamond(15), true);
    g.fillStyle(0xffffff, 1).fillPoints(diamond(11), true);
  });
  bakeGraphics(scene, BAND_STAR, 30, (g) => {
    drawStarIcon(g, 28, COLOUR.ink);
    drawStarIcon(g, 22, COLOUR.sunnyGold);
    g.fillStyle(0xffffff, 0.55).fillCircle(-5, -7, 4);
  });
  // The plate the instrument stands on.
  bakeGraphics(scene, BAND_PLATE, PLATE_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillCircle(0, 4, PLATE_R);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, PLATE_R);
    g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, PLATE_R);
  });
  // The sheen: a tall soft stripe, brightest down its middle.
  bakeGraphicsRect(scene, BAND_SHEEN, SHEEN.w / 2, SHEEN.h / 2, (g) => {
    const steps = 8;
    for (let i = steps; i >= 1; i--) {
      const hw = (SHEEN.w / 2) * (i / steps);
      g.fillStyle(0xffffff, 0.07).fillRect(-hw, -SHEEN.h / 2, hw * 2, SHEEN.h);
    }
  });
}

/** The instrument plate's radius, logical px. */
export const PLATE_RADIUS = PLATE_R;

function diamond(r: number): Phaser.Types.Math.Vector2Like[] {
  return [
    { x: 0, y: -r },
    { x: r * 0.72, y: 0 },
    { x: 0, y: r },
    { x: -r * 0.72, y: 0 },
  ];
}
