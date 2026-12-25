/**
 * The pick's shapes, baked once (a Graphics object would be traced again every frame it is on screen):
 * the card's face, its rim and glow (white, tinted to the launcher's rarity), the picture's spotlight, a
 * shard, a sparkle, the power bolt and the up-chevrons. Sizes are part of each key, so a card of another
 * size bakes its own.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { drawBoltIcon, drawStarIcon } from '../../../ui/icons';

const RADIUS = 28;
const RIM_PX = 10;
/** How far the glow reaches past the card, logical px. */
export const GLOW_PAD = 34;

const round = (n: number): number => Math.round(n);

/** The keys of a card of `w` x `h`. */
export function cardKeys(w: number, h: number): { face: string; rim: string; glow: string } {
  const s = `${round(w)}x${round(h)}`;
  return { face: `pick-face-${s}`, rim: `pick-rim-${s}`, glow: `pick-glow-${s}` };
}

export const PICK_SPOT = 'pick-spot';
export const PICK_SHARD = 'pick-shard';
export const PICK_SPARK = 'pick-spark';
export const PICK_BOLT = 'pick-bolt';
export const PICK_CHEVRON = 'pick-chevron';
export const PICK_FLASH_PAD = 6;

/** Bakes everything a card of `w` x `h` needs (idempotent). */
export function bakePickArt(scene: Phaser.Scene, w: number, h: number): void {
  const k = cardKeys(w, h);
  const hw = w / 2;
  const hh = h / 2;
  // The rim: the whole card in white (tinted to the rarity), with a darker lip at the bottom for depth.
  bakeGraphicsRect(scene, k.rim, hw + 4, hh + 8, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillRoundedRect(-hw, -hh + 8, w, h, RADIUS);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-hw, -hh, w, h, RADIUS);
  });
  // The face: Cloud, inset by the rim, a soft top sheen, and a band at the bottom for the power row.
  bakeGraphicsRect(scene, k.face, hw, hh, (g) => {
    const iw = w - RIM_PX * 2;
    const ih = h - RIM_PX * 2;
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-iw / 2, -ih / 2, iw, ih, RADIUS - RIM_PX + 4);
    g.fillStyle(0xffffff, 0.5).fillRoundedRect(-iw / 2 + 8, -ih / 2 + 6, iw - 16, ih * 0.16, 16);
    g.fillStyle(COLOUR.ink, 0.07).fillRoundedRect(-iw / 2 + 10, ih / 2 - 64, iw - 20, 54, 18);
  });
  // The glow: rings of falling alpha around the card's outline.
  bakeGraphicsRect(scene, k.glow, hw + GLOW_PAD, hh + GLOW_PAD, (g) => {
    const steps = 9;
    for (let i = steps; i >= 1; i--) {
      const p = (GLOW_PAD * i) / steps;
      g.fillStyle(0xffffff, 0.06 + 0.02 * (steps - i));
      g.fillRoundedRect(-hw - p, -hh - p, w + 2 * p, h + 2 * p, RADIUS + p);
    }
  });
  bakeShared(scene);
}

function bakeShared(scene: Phaser.Scene): void {
  bakeGraphics(scene, PICK_SPOT, 130, (g) => {
    for (let i = 10; i >= 1; i--) g.fillStyle(0xffffff, 0.07).fillCircle(0, 0, 13 * i);
  });
  bakeGraphics(scene, PICK_SHARD, 26, (g) => {
    g.fillStyle(COLOUR.ink, 0.5).fillTriangle(-20, -14, 24, -6, -4, 24);
    g.fillStyle(0xffffff, 1).fillTriangle(-22, -18, 20, -10, -8, 20);
  });
  bakeGraphics(scene, PICK_SPARK, 18, (g) => drawStarIcon(g, 16, 0xffffff));
  bakeGraphics(scene, PICK_BOLT, 22, (g) => {
    g.lineStyle(0, 0, 0);
    drawBoltIcon(g, 42, COLOUR.ink);
    g.translateCanvas(-1.5, -2);
    drawBoltIcon(g, 34, COLOUR.sunnyGold);
  });
  bakeGraphicsRect(scene, PICK_CHEVRON, 18, 14, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillTriangle(-17, 11, 0, -13, 17, 11);
    g.fillStyle(COLOUR.mintGreen, 1).fillTriangle(-12, 8, 0, -8, 12, 8);
  });
}
