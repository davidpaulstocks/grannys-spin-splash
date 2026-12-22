/** The Great Gong's pictures: the owner's painted gong in its stand (one picture), a minimal baked stand-in if it has not loaded, and the shockwave ring. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { GG_PICTURE } from './greatGong.data';

export const FALLBACK_KEY = 'ggong-fallback';
export const SHOCK_RING_KEY = 'ggong-shock';
export const SHOCK_RING_HALF = 128;
/** The fallback is baked at the painted picture's shape (512 by 498) so the two are interchangeable. */
const FB_HALF = 256;

/** Starts fetching the painted gong (no wait; the gong uses the stand-in until it is in). */
export function loadGongPicture(scene: Phaser.Scene): void {
  loadPictures(scene, [GG_PICTURE], () => undefined);
}

/** The texture to show: the painted gong when it is in, else the stand-in. */
export function gongTexture(scene: Phaser.Scene): string {
  bakeGongArt(scene);
  return scene.textures.exists(GG_PICTURE.key) ? GG_PICTURE.key : FALLBACK_KEY;
}

/** Bakes the stand-in (a bronze disc with a sun in a plain wooden frame) and the gold shockwave ring (idempotent). */
export function bakeGongArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, FALLBACK_KEY, FB_HALF, (g) => {
    const wood = 0x8a4f2b;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-240, -230, 480, 460, 24);
    g.fillStyle(wood, 1).fillRoundedRect(-232, -222, 464, 444, 20);
    g.fillStyle(0x000000, 0).fillRect(0, 0, 1, 1);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 134);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.7), 1).fillCircle(0, 0, 128);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(-3, -3, 116);
    g.lineStyle(5, shade(COLOUR.sunnyGold, 0.65), 1).strokeCircle(0, 0, 92);
    g.fillStyle(shade(COLOUR.sunnyGold, 1.25), 1).fillCircle(0, 0, 40);
    g.fillStyle(0xffffff, 0.6).fillCircle(-40, -44, 12);
  });
  bakeGraphics(scene, SHOCK_RING_KEY, SHOCK_RING_HALF, (g) => {
    for (let i = 0; i < 6; i++) {
      g.lineStyle(26 - i * 4, COLOUR.sunnyGold, 0.1 + i * 0.12);
      g.strokeCircle(0, 0, SHOCK_RING_HALF - 20 - i);
    }
    g.lineStyle(4, 0xffffff, 0.9).strokeCircle(0, 0, SHOCK_RING_HALF - 24);
  });
}
