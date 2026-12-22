/** The seam thief's drawn pieces (baked once): the gold record he steals, his signpost, the twinkle of his wink, and a stand-in if his picture is missing. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const SEAM_ART = {
  record: 'carn_seam_record',
  sign: 'carn_seam_sign',
  twinkle: 'carn_seam_twinkle',
  standIn: 'carn_seam_standin',
} as const;

export const RECORD_HALF = 42;
export const SIGN_HALF = 90;

export function bakeSeamArt(scene: Phaser.Scene): void {
  const gold = COLOUR.sunnyGold;
  bakeGraphics(scene, SEAM_ART.record, RECORD_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, RECORD_HALF - 2);
    g.lineStyle(2, gold, 0.55);
    for (const r of [34, 28, 22]) g.strokeCircle(0, 0, r);
    g.fillStyle(gold, 1).fillCircle(0, 0, 15);
    g.fillStyle(shade(gold, 0.7), 1).fillCircle(0, 0, 4);
    g.fillStyle(0xffffff, 0.45).fillTriangle(-30, -22, -8, -34, -14, -16);
  });
  bakeGraphics(scene, SEAM_ART.sign, SIGN_HALF, (g) => {
    const wood = 0x8a5a2b;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-9, 0, 18, SIGN_HALF - 2, 4);
    g.fillStyle(wood, 1).fillRoundedRect(-5, 2, 10, SIGN_HALF - 8, 3);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-52, -22, 104, 40, 10);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-47, -17, 94, 30, 7);
    g.fillStyle(COLOUR.heatOrange, 1).fillTriangle(8, -12, 40, -2, 8, 8);
    g.fillRect(-36, -6, 46, 8);
  });
  bakeGraphics(scene, SEAM_ART.twinkle, 18, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(0, -17, 4, 0, -4, 0);
    g.fillTriangle(0, 17, 4, 0, -4, 0);
    g.fillTriangle(-17, 0, 0, 4, 0, -4);
    g.fillTriangle(17, 0, 0, 4, 0, -4);
    g.fillStyle(gold, 1).fillCircle(0, 0, 4);
  });
  bakeGraphics(scene, SEAM_ART.standIn, 40, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 6, 62, 46);
    g.fillCircle(18, -14, 18);
    g.fillStyle(0xffffff, 1).fillEllipse(0, 12, 32, 22);
    g.fillStyle(COLOUR.sunnyGold, 1).fillTriangle(30, -14, 44, -10, 30, -6);
    g.fillStyle(0xffffff, 1).fillCircle(22, -18, 4);
  });
}
