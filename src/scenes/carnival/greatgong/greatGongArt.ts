/** The Great Gong's pictures: the owner's painted gong in its stand (one picture), a minimal baked stand-in if it has not loaded, and the shockwave ring. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { loadPictures } from '../../../utils/onDemandArt';
import { GG_PICTURE } from './greatGong.data';

export const FALLBACK_KEY = 'ggong-fallback';
export const SHOCK_RING_KEY = 'ggong-shock';
export const SHOCK_RING_HALF = 128;
/** The fallback is baked at the painted picture's shape (512 by 498) so the two are interchangeable. */
const FB_HALF = 256;

/** Starts fetching the painted gong (no wait; the gong uses the stand-in until it is in). */
export function loadGongPicture(scene: Phaser.Scene): void {
  // Decoded off the game's thread: it arrives in the first seconds of play.
  addPictureDecoded(scene, GG_PICTURE.key, GG_PICTURE.path, () =>
    loadPictures(scene, [GG_PICTURE], () => undefined),
  );
}

/** The texture to show: the painted gong when it is in, else the stand-in. */
export function gongTexture(scene: Phaser.Scene): string {
  bakeShockRing(scene);
  if (scene.textures.exists(GG_PICTURE.key)) return GG_PICTURE.key;
  // The stand-in is a 512 px square (four times that in canvas pixels on a sharp screen): only made when it is shown.
  bakeFallback(scene);
  return FALLBACK_KEY;
}

/** Bakes the stand-in and the shockwave ring (idempotent). */
export function bakeGongArt(scene: Phaser.Scene): void {
  bakeFallback(scene);
  bakeShockRing(scene);
}

/** The stand-in: a bronze disc with a sun in a plain wooden frame. */
function bakeFallback(scene: Phaser.Scene): void {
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
}

/** The gold shockwave ring (idempotent): also baked ahead by the warm-up. */
export function bakeShockRing(scene: Phaser.Scene): void {
  bakeGraphics(scene, SHOCK_RING_KEY, SHOCK_RING_HALF, (g) => {
    for (let i = 0; i < 6; i++) {
      g.lineStyle(26 - i * 4, COLOUR.sunnyGold, 0.1 + i * 0.12);
      g.strokeCircle(0, 0, SHOCK_RING_HALF - 20 - i);
    }
    g.lineStyle(4, 0xffffff, 0.9).strokeCircle(0, 0, SHOCK_RING_HALF - 24);
  });
}
