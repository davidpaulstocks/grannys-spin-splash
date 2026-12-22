/** The grumpy-aura and sparkle pictures (baked once): a pulsing brown ring, a steam puff, a bubble with a coin purse or a muted note, a gold note sparkle. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { AURA } from './splash.data';

export const MARK_ART = {
  aura: 'carn_mark_aura',
  steam: 'carn_mark_steam',
  purse: 'carn_mark_purse',
  muted: 'carn_mark_muted',
  sparkle: 'carn_mark_sparkle',
} as const;

const AURA_R = 80;
const STEAM_R = 12;

function bubble(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, AURA.bubbleR + 3);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, AURA.bubbleR);
}

/** Bakes every mark picture (idempotent). */
export function bakeMarkArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, MARK_ART.aura, AURA_R + 8, (g) => {
    g.lineStyle(9, AURA.ring, 0.35).strokeCircle(0, 0, AURA_R + 3);
    g.lineStyle(5, AURA.ring, 1).strokeCircle(0, 0, AURA_R - 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.lineStyle(4, AURA.ring, 1).lineBetween(
        Math.cos(a) * (AURA_R + 2),
        Math.sin(a) * (AURA_R + 2),
        Math.cos(a) * (AURA_R + 8),
        Math.sin(a) * (AURA_R + 8),
      );
    }
  });
  bakeGraphics(scene, MARK_ART.steam, STEAM_R + 4, (g) => {
    g.fillStyle(AURA.steam, 1)
      .fillCircle(-5, 2, STEAM_R * 0.7)
      .fillCircle(5, 2, STEAM_R * 0.7);
    g.fillCircle(0, -3, STEAM_R * 0.85);
  });
  bakeGraphics(scene, MARK_ART.purse, AURA.bubbleR + 6, (g) => {
    bubble(g);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 4, 24, 22);
    g.fillStyle(0x8a5a3a, 1).fillEllipse(0, 4, 20, 18);
    g.fillStyle(COLOUR.ink, 1).fillRect(-6, -9, 12, 6);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 5, 6);
    g.lineStyle(2, shade(COLOUR.sunnyGold, 0.7), 1).strokeCircle(0, 5, 3.5);
  });
  bakeGraphics(scene, MARK_ART.muted, AURA.bubbleR + 6, (g) => {
    bubble(g);
    g.fillStyle(COLOUR.softSlate, 1).fillEllipse(-4, 8, 14, 10);
    g.fillRect(2, -12, 4, 20);
    g.fillRect(2, -12, 11, 5);
    g.fillStyle(COLOUR.ink, 1).fillCircle(-4, 8, 2).fillCircle(0, 15, 1.6).fillCircle(5, 15, 1.6);
  });
  bakeGraphics(scene, MARK_ART.sparkle, AURA.sparkleR + 4, (g) => {
    const r = AURA.sparkleR;
    g.fillStyle(COLOUR.ink, 1).fillTriangle(-r - 2, 0, 0, -r * 0.45 - 2, 0, r * 0.45 + 2);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillTriangle(-r, 0, 0, -r * 0.4, 0, r * 0.4).fillTriangle(r, 0, 0, -r * 0.4, 0, r * 0.4);
    g.fillTriangle(0, -r, -r * 0.4, 0, r * 0.4, 0).fillTriangle(0, r, -r * 0.4, 0, r * 0.4, 0);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 2.5);
  });
}
