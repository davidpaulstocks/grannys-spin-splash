/**
 * The uplifted wheel's small baked drawings, each drawn once into a texture (never per frame): the name
 * plate, the spokes and the disc of the big wheel, and for the fly-over the plane's wings and propeller,
 * clouds, the vignette, the pins and the dotted trail. Painted pictures (the rim, hub, bus, frames) are
 * used where they are in; these are the stand-ins and the extras.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { WHEEL_LOOK } from './wheel.data';

const INK = WHEEL_LOOK.inkColour;
const GOLD = WHEEL_LOOK.goldColour;
const rk = (n: number): number => Math.round(n);

/** A name plate: paper with an ink outline, `w` by `h`. */
export function bakePlateKey(scene: Phaser.Scene, w: number, h: number, gold: boolean): string {
  const k = `uplift-plate-${rk(w)}x${rk(h)}${gold ? 'g' : ''}`;
  bakeGraphicsRect(scene, k, w / 2 + 3, h / 2 + 3, (g) => {
    const r = h * 0.32;
    g.fillStyle(gold ? 0xfff0b0 : WHEEL_LOOK.paperColour, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(Math.max(2.5, h * 0.06), gold ? 0xe59a00 : INK, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
  });
  return k;
}

/** A spoke: a gold bar `len` long and `thick` wide with an ink outline, drawn from (0, 0) upward (centred on its own middle). */
export function bakeSpoke(scene: Phaser.Scene, len: number, thick: number): string {
  const k = `uplift-spoke-${rk(len)}x${rk(thick)}`;
  bakeGraphicsRect(scene, k, thick / 2 + 3, len / 2 + 3, (g) => {
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-thick / 2 - 2.5, -len / 2 - 2.5, thick + 5, len + 5, thick * 0.5);
    g.fillStyle(GOLD, 1);
    g.fillRoundedRect(-thick / 2, -len / 2, thick, len, thick * 0.4);
    g.fillStyle(0xffffff, 0.4);
    g.fillRoundedRect(-thick * 0.32, -len / 2 + 4, thick * 0.2, len - 8, thick * 0.1);
  });
  return k;
}

/** The wheel's body: a warm disc, paler at the middle (drawn at a small size and shown large). */
export function bakeDisc(scene: Phaser.Scene): string {
  const k = 'uplift-disc';
  bakeGraphics(scene, k, 128, (g) => {
    for (let i = 20; i >= 1; i--) {
      const t = i / 20;
      g.fillStyle(t > 0.93 ? 0xffb3d1 : t > 0.5 ? 0xfff0cf : 0xfffbe8, 1);
      g.fillCircle(0, 0, 128 * t);
    }
  });
  return k;
}

/** A soft vignette: clear in the middle, dark toward the corners. */
export function bakeVignette(scene: Phaser.Scene): string {
  const k = 'uplift-vignette';
  bakeGraphics(scene, k, 128, (g) => {
    for (let r = 60; r <= 182; r += 2) {
      const t = (r - 60) / 122;
      g.lineStyle(3, 0x10122a, Math.min(0.62, t * t * 0.75));
      g.strokeCircle(0, 0, r);
    }
  });
  return k;
}

/** A cloud puff: white blobs with a soft base, 240 by 120. */
export function bakeCloud(scene: Phaser.Scene, variant: number): string {
  const k = `uplift-cloud-${variant}`;
  bakeGraphicsRect(scene, k, 120, 60, (g) => {
    const blobs = [
      [-60, 10, 38],
      [-22, -8, 46],
      [22, -2, 42],
      [62, 12, 32],
      [0, 16, 44],
    ];
    for (const [x, y, r] of blobs) {
      const dx = variant === 1 ? -x : x;
      g.fillStyle(0xdfe9f5, 0.5);
      g.fillCircle(dx, (y as number) + 6, (r as number) + 4);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(dx, y as number, r as number);
    }
  });
  return k;
}

/** The toy plane's wings (seen from above): one wide cream wing with pink tips and an ink outline, 300 by 64. */
export function bakeWings(scene: Phaser.Scene): string {
  const k = 'uplift-wings';
  bakeGraphicsRect(scene, k, 150, 34, (g) => {
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-148, -30, 296, 60, 26);
    g.fillStyle(WHEEL_LOOK.paperColour, 1);
    g.fillRoundedRect(-143, -25, 286, 50, 22);
    g.fillStyle(WHEEL_LOOK.rimColour, 1);
    g.fillRoundedRect(-143, -25, 46, 50, 20);
    g.fillRoundedRect(97, -25, 46, 50, 20);
    g.fillStyle(0xffffff, 0.55);
    g.fillRoundedRect(-92, -19, 184, 10, 5);
  });
  return k;
}

/** The tail plane, a smaller wing, 150 by 40. */
export function bakeTail(scene: Phaser.Scene): string {
  const k = 'uplift-tail';
  bakeGraphicsRect(scene, k, 75, 22, (g) => {
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-73, -18, 146, 36, 16);
    g.fillStyle(WHEEL_LOOK.rimColour, 1);
    g.fillRoundedRect(-69, -14, 138, 28, 13);
  });
  return k;
}

/** A propeller: two blades and a hub, 140 across. */
export function bakeProp(scene: Phaser.Scene): string {
  const k = 'uplift-prop';
  bakeGraphics(scene, k, 70, (g) => {
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-66, -9, 132, 18, 9);
    g.fillStyle(0xffe27a, 1);
    g.fillRoundedRect(-62, -6, 124, 12, 6);
    g.fillStyle(INK, 1);
    g.fillCircle(0, 0, 13);
    g.fillStyle(0xff6ba8, 1);
    g.fillCircle(0, 0, 8);
  });
  return k;
}

/** An afterburner flame, 40 by 120, its root at the top: orange, gold, then a pale hot core. */
export function bakeFlame(scene: Phaser.Scene): string {
  const k = 'uplift-flame';
  bakeGraphicsRect(scene, k, 20, 60, (g) => {
    const tongue = (w: number, len: number, colour: number, alpha: number): void => {
      const top = -58;
      const pts = Array.from({ length: 25 }, (_, i) => {
        const u = i / 24;
        const side = u <= 0.5 ? 1 : -1;
        const t = u <= 0.5 ? u * 2 : (1 - u) * 2;
        // Narrow at the nozzle, fattest a quarter of the way down, then a point.
        const half = w * (0.62 + 1.5 * t) * Math.pow(1 - t, 0.9);
        return { x: side * Math.min(w, half), y: top + len * t };
      });
      g.fillStyle(colour, alpha);
      g.fillPoints(pts, true);
    };
    tongue(19, 116, 0xff5a2b, 0.75);
    tongue(15, 98, 0xff8a3d, 1);
    tongue(10.5, 72, GOLD, 1);
    tongue(6, 44, 0xfffbe0, 1);
  });
  return k;
}

/** A short vapour trail, 24 by 160, thick at the top and gone at the bottom. */
export function bakeContrail(scene: Phaser.Scene): string {
  const k = 'uplift-contrail';
  bakeGraphicsRect(scene, k, 12, 80, (g) => {
    for (let i = 0; i < 40; i++) {
      const t = i / 40;
      const w = 8 + 14 * t;
      g.fillStyle(0xffffff, 0.55 * (1 - t));
      g.fillRect(-w / 2, -80 + i * 4, w, 4);
      g.fillRect(-w / 4, -80 + i * 4, w / 2, 4);
    }
  });
  return k;
}

/** A gold star pin for a world freed. */
export function bakeStarPin(scene: Phaser.Scene): string {
  const k = 'uplift-starpin';
  bakeGraphics(scene, k, 20, (g) => {
    const pts = (r0: number, r1: number): { x: number; y: number }[] =>
      Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? r0 : r1;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r };
      });
    g.fillStyle(INK, 1);
    g.fillPoints(pts(19, 8.5), true);
    g.fillStyle(GOLD, 1);
    g.fillPoints(pts(14.5, 6.5), true);
  });
  return k;
}

/** A gold ring that marks where the plane is going. */
export function bakeTarget(scene: Phaser.Scene): string {
  const k = 'uplift-target';
  bakeGraphics(scene, k, 64, (g) => {
    g.lineStyle(14, INK, 1);
    g.strokeCircle(0, 0, 54);
    g.lineStyle(8, GOLD, 1);
    g.strokeCircle(0, 0, 54);
    g.lineStyle(4, 0xffffff, 0.8);
    g.strokeCircle(0, 0, 54);
  });
  return k;
}

/** One solid white pixel, for a flash scaled over the screen. */
export function bakeWhite(scene: Phaser.Scene): string {
  const k = 'uplift-white';
  bakeGraphics(scene, k, 4, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillRect(-4, -4, 8, 8);
  });
  return k;
}
