/**
 * The stickers' pictures, baked once (no download; a painted sticker kit can replace them later, see
 * `stickerScale`): a die-cut sticker, a white border with a thin ink edge and a soft shadow round an
 * ink-rimmed face tinted for its kind, with faint sun rays and a gloss, and the kind's icon
 * (`stickerIcons.ts`); and the ribbon a sticker's shout sits on. Shown at any size by scaling.
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import { STICKER_ICONS } from './stickerIcons';
import { mix } from './stickerRules';
import type { StickerSpec } from './stickers.data';

/** The sticker's radius as baked, logical px, white border included (its texture reaches a little further for the shadow). */
export const STICKER_R = 66;
const HALF = STICKER_R + 10;
const FACE_R = STICKER_R - 12;

export const stickerKey = (art: StickerSpec['art']): string => `sticker-${art}`;

/** The ribbon under a shout: baked at this half size, stretched to the word. */
export const RIBBON = { key: 'sticker-ribbon', halfW: 100, halfH: 30, tail: 22 } as const;

/** The face's tint for each kind (its colour mixed well into cream). */
const TINT: Record<StickerSpec['art'], number> = {
  stone: COLOUR.mintGreen,
  star: COLOUR.sunnyGold,
  splash: COLOUR.waterBlue,
  chain: COLOUR.grannyPink,
  broken: COLOUR.heatOrange,
  heart: COLOUR.grannyPink,
};

function plate(g: Phaser.GameObjects.Graphics, tint: number): void {
  const face = mix(tint, COLOUR.cloud, 0.72);
  g.fillStyle(COLOUR.ink, 0.25).fillCircle(4, 7, STICKER_R + 1);
  // The die-cut white border with a thin ink edge.
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, STICKER_R);
  g.fillStyle(0xffffff, 1).fillCircle(0, 0, STICKER_R - 2.5);
  // The face: an ink rim, the tinted paper, faint sun rays and a gloss.
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, FACE_R + 2);
  g.fillStyle(face, 1).fillCircle(0, 0, FACE_R - 3);
  g.fillStyle(shade(face, 0.93), 1);
  for (let i = 0; i < 12; i += 2) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 1) / 12) * Math.PI * 2;
    g.slice(0, 0, FACE_R - 3, a0, a1, false).fillPath();
  }
  g.fillStyle(0xffffff, 0.55).fillEllipse(-18, -FACE_R * 0.58, FACE_R * 0.9, FACE_R * 0.32);
}

/** Bakes the sticker for `art` (idempotent) and returns its key. */
export function bakeSticker(scene: Phaser.Scene, art: StickerSpec['art']): string {
  const key = stickerKey(art);
  bakeGraphics(scene, key, HALF, (g) => {
    plate(g, TINT[art]);
    STICKER_ICONS[art](g);
  });
  return key;
}

/** Bakes the ribbon (idempotent): a Granny Pink band with folded tails and an ink outline. */
export function bakeRibbon(scene: Phaser.Scene): string {
  const { halfW: w, halfH: h, tail: t } = RIBBON;
  bakeGraphicsRect(scene, RIBBON.key, w + 4, h + 10, (g) => {
    const pink = COLOUR.grannyPink;
    const tails = (grow: number, c: number): void => {
      g.fillStyle(c, 1);
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * (w - t - grow), -h + 10 - grow);
        g.lineTo(s * (w + grow), -h + 10 - grow);
        g.lineTo(s * (w - t * 0.6), 4);
        g.lineTo(s * (w + grow), h + 8 + grow);
        g.lineTo(s * (w - t - grow), h + 8 + grow);
        g.closePath();
        g.fillPath();
      }
    };
    tails(3, COLOUR.ink);
    tails(0, shade(pink, 0.72));
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w + t - 3, -h - 3, (w - t) * 2 + 6, h * 2 + 6, 10);
    g.fillStyle(pink, 1).fillRoundedRect(-w + t, -h, (w - t) * 2, h * 2, 8);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w + t + 6, -h + 5, (w - t) * 2 - 12, h * 0.55, 6);
  });
  return RIBBON.key;
}

/**
 * The scale that shows sticker picture `key` `heightPx` tall. The one line to change when painted
 * stickers arrive: a baked sticker is drawn at the render scale, a painted one is its own size.
 */
export function stickerScale(scene: Phaser.Scene, key: string, heightPx: number): number {
  if (key.startsWith('sticker-')) return (BAKED_SCALE * heightPx) / (STICKER_R * 2);
  const f = scene.textures.getFrame(key);
  return heightPx / Math.max(1, f.height);
}
