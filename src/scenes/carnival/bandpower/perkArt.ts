/**
 * The band's baked pictures: one round perk badge a family (ripples for the drum's longer chain, a shield
 * knocked aside for brass, an hourglass for the strings' slow-mo, a heart coming back for woodwind, a coin
 * for keys), the helpers' water drop, the note and glint a toss throws, and a musician's floor shadow.
 * Each is drawn once into a texture (`bake`), so nothing here is traced again in play.
 */

import type Phaser from 'phaser';

import { drawCoinIcon, drawNoteIcon } from '../../../ui/icons';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { PerkFamily } from './bandpower.data';

/** A badge's radius as baked, logical px (shown smaller by scale). */
export const BADGE_R = 26;
export const DROP_KEY = 'bp_drop';
export const NOTE_KEY = 'bp_note';
export const GLINT_KEY = 'bp_glint';
export const SHADOW_KEY = 'bp_shadow';
export const SLOT_KEY = 'bp_slot';
export const SLOT_R = 56;

export const badgeKey = (f: PerkFamily): string => `bp_badge_${f}`;

/** The colour behind each family's picture. */
export const FAMILY_TINT: Readonly<Record<PerkFamily, number>> = {
  percussion: COLOUR.heatOrange,
  brass: COLOUR.sunnyGold,
  strings: COLOUR.grannyPink,
  woodwind: COLOUR.mintGreen,
  keys: COLOUR.waterBlue,
};

function heart(g: Phaser.GameObjects.Graphics, cx: number, cy: number, s: number): void {
  g.fillCircle(cx - s * 0.5, cy - s * 0.25, s * 0.55);
  g.fillCircle(cx + s * 0.5, cy - s * 0.25, s * 0.55);
  g.fillTriangle(cx - s * 1.02, cy - s * 0.05, cx + s * 1.02, cy - s * 0.05, cx, cy + s * 1.05);
}

const DRAW: Readonly<Record<PerkFamily, (g: Phaser.GameObjects.Graphics) => void>> = {
  percussion: (g) => {
    // A splash spreading wider: a drop in two rings.
    g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 2, 11).strokeCircle(0, 2, 17);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 4, 6).fillTriangle(-5, 2, 5, 2, 0, -8);
  },
  brass: (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-11, -13, 18, 16, 3);
    g.fillTriangle(-11, 2, 7, 2, -2, 15);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-8, -10, 12, 11, 2);
    g.lineStyle(4, COLOUR.ink, 1);
    g.lineBetween(9, -12, 15, -16);
    g.lineBetween(11, -4, 17, -6);
  },
  strings: (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRect(-11, -15, 22, 4).fillRect(-11, 11, 22, 4);
    g.fillTriangle(-8, -11, 8, -11, 0, 0).fillTriangle(-8, 11, 8, 11, 0, 0);
    g.fillStyle(COLOUR.cloud, 1).fillTriangle(-4, 9, 4, 9, 0, 3);
  },
  woodwind: (g) => {
    g.fillStyle(COLOUR.ink, 1);
    heart(g, -2, 1, 11);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRect(9, -15, 4, 12).fillRect(5, -11, 12, 4);
  },
  keys: (g) => drawCoinIcon(g, 17, COLOUR.sunnyGold, COLOUR.ink),
};

/** Bakes every picture the band uses (cheap after the first world: a baked key is kept). */
export function bakeBandPower(scene: Phaser.Scene): void {
  for (const f of Object.keys(DRAW) as PerkFamily[]) {
    bakeGraphics(scene, badgeKey(f), BADGE_R + 2, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BADGE_R);
      g.fillStyle(FAMILY_TINT[f], 1).fillCircle(0, 0, BADGE_R - 3);
      g.fillStyle(COLOUR.cloud, 0.85).fillCircle(0, 0, BADGE_R - 8);
      DRAW[f](g);
    });
  }
  bakeGraphics(scene, DROP_KEY, 16, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 3, 10).fillTriangle(-9, 0, 9, 0, 0, -15);
    g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 3, 7.5).fillTriangle(-6.5, 1, 6.5, 1, 0, -11);
    g.fillStyle(COLOUR.cloud, 0.9).fillCircle(-2.5, 2, 2.4);
  });
  bakeGraphics(scene, NOTE_KEY, 16, (g) => {
    g.translateCanvas(1, 1);
    drawNoteIcon(g, 24, COLOUR.ink);
    g.translateCanvas(-2, -2);
    drawNoteIcon(g, 22, COLOUR.sunnyGold);
  });
  bakeGraphics(scene, GLINT_KEY, 14, (g) => {
    g.fillStyle(COLOUR.cloud, 1);
    g.fillTriangle(-3, 0, 3, 0, 0, -13).fillTriangle(-3, 0, 3, 0, 0, 13);
    g.fillTriangle(0, -3, 0, 3, -13, 0).fillTriangle(0, -3, 0, 3, 13, 0);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 3);
  });
  bakeGraphics(scene, SHADOW_KEY, 40, (g) => {
    g.fillStyle(COLOUR.ink, 0.28).fillEllipse(0, 0, 76, 18);
  });
  bakeGraphics(scene, SLOT_KEY, SLOT_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.55).fillCircle(0, 0, SLOT_R);
    g.lineStyle(7, COLOUR.sunnyGold, 1).strokeCircle(0, 0, SLOT_R - 4);
    g.lineStyle(2, COLOUR.ink, 1).strokeCircle(0, 0, SLOT_R);
  });
}
