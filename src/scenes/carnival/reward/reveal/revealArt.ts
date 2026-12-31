/** The reveal's own drawings, each baked once into a texture, and the pictures that fill a box. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

const GOLD_DEEP = 0xe59a00;
const CORNER = 26;
const n = Math.round;

/** The frame round the painting, `w` by `h` outside, `rim` wide: paper, or gold for a golden world. */
export function bakeCardFrame(
  scene: Phaser.Scene,
  w: number,
  h: number,
  rim: number,
  gold: boolean,
): string {
  const key = `reveal-frame-${n(w)}x${n(h)}${gold ? 'g' : ''}`;
  bakeGraphicsRect(scene, key, w / 2 + 6, h / 2 + 6, (g) => {
    const line = (inset: number, width: number, colour: number, alpha = 1): void => {
      g.lineStyle(width, colour, alpha);
      g.strokeRoundedRect(
        -w / 2 + inset,
        -h / 2 + inset,
        w - inset * 2,
        h - inset * 2,
        Math.max(4, CORNER - inset),
      );
    };
    line(rim / 2, rim + 7, COLOUR.ink);
    line(rim / 2, rim, gold ? COLOUR.sunnyGold : COLOUR.cloud);
    if (gold) {
      line(rim * 0.8, rim * 0.22, GOLD_DEEP);
      line(rim * 0.3, rim * 0.2, 0xfff3c4, 0.9);
    }
  });
  return key;
}

/** The NEW flag: a pink pennant with a notched tail, `w` by `h`. */
export function bakeFlag(scene: Phaser.Scene, w: number, h: number): string {
  const key = `reveal-flag-${n(w)}x${n(h)}`;
  bakeGraphicsRect(scene, key, w / 2 + 5, h / 2 + 5, (g) => {
    const shape = (o: number): { x: number; y: number }[] => [
      { x: -w / 2 - o, y: -h / 2 - o },
      { x: w / 2 + o * 1.6, y: -h / 2 - o },
      { x: w / 2 - h * 0.28 + o, y: 0 },
      { x: w / 2 + o * 1.6, y: h / 2 + o },
      { x: -w / 2 - o, y: h / 2 + o },
    ];
    g.fillStyle(COLOUR.ink, 1).fillPoints(shape(3.5), true);
    g.fillStyle(COLOUR.grannyPink, 1).fillPoints(shape(0), true);
  });
  return key;
}

/** One bead of the fuse, lying along x. */
export function bakeBead(scene: Phaser.Scene, len: number, thick: number): string {
  const key = `reveal-bead-${n(len)}x${n(thick)}`;
  bakeGraphicsRect(scene, key, len / 2 + 3, thick / 2 + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -len / 2 - 2,
      -thick / 2 - 2,
      len + 4,
      thick + 4,
      thick / 2 + 2,
    );
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-len / 2, -thick / 2, len, thick, thick / 2);
    g.fillStyle(0xfff3c4, 0.9).fillRoundedRect(
      -len / 2 + 3,
      -thick / 2 + 2,
      len - 6,
      thick * 0.3,
      thick * 0.15,
    );
  });
  return key;
}

/** The fuse's burning end: a small four-pointed star with a hot heart. */
export function bakeSpark(scene: Phaser.Scene): string {
  const key = 'reveal-spark';
  bakeGraphics(scene, key, 30, (g) => {
    const star = (r: number, waist: number): { x: number; y: number }[] =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8;
        const rr = i % 2 ? waist : i % 4 ? r * 0.62 : r;
        return { x: Math.cos(a) * rr, y: Math.sin(a) * rr };
      });
    g.fillStyle(COLOUR.heatOrange, 1).fillPoints(star(28, 12), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(star(21, 9), true);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 7);
  });
  return key;
}

/** A gold coin for a world whose painted one is not in. */
export function bakeGoldCoin(scene: Phaser.Scene): string {
  const key = 'reveal-coin';
  bakeGraphics(scene, key, 40, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 40);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 35);
    g.lineStyle(4, GOLD_DEEP, 1).strokeCircle(0, 0, 26);
  });
  return key;
}

/** A strip of coloured paper, tinted as it is thrown. */
export function bakePaper(scene: Phaser.Scene): string {
  const key = 'reveal-paper';
  bakeGraphicsRect(scene, key, 6, 9, (g) => {
    g.fillStyle(0xffffff, 1).fillRoundedRect(-6, -9, 12, 18, 2);
  });
  return key;
}

/** Sizes `img` to fill `w` by `h`, the rest of it cropped away evenly. */
export function fillBox(
  img: Phaser.GameObjects.Image,
  w: number,
  h: number,
): Phaser.GameObjects.Image {
  const iw = img.frame.realWidth;
  const ih = img.frame.realHeight;
  const s = Math.max(w / iw, h / ih);
  const cw = w / s;
  const ch = h / s;
  return img.setCrop((iw - cw) / 2, (ih - ch) / 2, cw, ch).setScale(s);
}

/** Sizes `img` to be `h` tall and no wider than `maxW`. */
export function fitTall(
  img: Phaser.GameObjects.Image,
  h: number,
  maxW = h * 1.5,
): Phaser.GameObjects.Image {
  return img.setScale(Math.min(h / Math.max(1, img.height), maxW / Math.max(1, img.width)));
}
