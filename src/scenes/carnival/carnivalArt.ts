/** The carnival's baked shapes (made once, drawn as images): droplets, rings, coins, blades, the crosshair, missiles. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { bakeBombArt } from './bossBombArt';
import { paintGlowAndVignette } from './standins/paintedLight';
import { paintSplash } from './standins/paintedWater';

export const ART = {
  droplet: 'carn_droplet',
  ring: 'carn_ring',
  coin: 'carn_coin',
  blades: 'carn_blades',
  cross: 'carn_cross',
  missile: 'carn_missile',
  dim: 'carn_dim',
  /** A plain white square, for bars that are tinted (the dim square is ink and would stay black). */
  white: 'carn_white',
  spark: 'carn_spark',
  bag: 'carn_bag',
  halo: 'carn_halo',
  vignette: 'carn_vignette',
  glow: 'carn_glow',
  piece: 'carn_piece',
  peg: 'carn_peg',
} as const;

const DROPLET_R = 12;
const RING_R = 60;
const COIN_R = 15;
const BLADES_R = 92;
const CROSS_R = 34;
const MISSILE_R = 28;
const BAG_R = 16;

const HALO_R = 100;

/** Bakes every shape (idempotent). */
export function bakeCarnivalArt(scene: Phaser.Scene): void {
  paintSplash(scene, { key: ART.droplet, r: DROPLET_R }, RING_R);
  bakeGraphics(scene, ART.droplet, DROPLET_R + 2, (g) => {
    g.fillStyle(COLOUR.ink, 0.9).fillCircle(0, 0, DROPLET_R + 1);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, DROPLET_R - 1);
    g.fillStyle(COLOUR.waterBlue, 0.35).fillCircle(2, 3, DROPLET_R - 4);
  });
  bakeGraphics(scene, ART.ring, RING_R + 6, (g) => {
    g.lineStyle(7, 0xffffff, 1).strokeCircle(0, 0, RING_R);
  });
  bakeGraphics(scene, ART.coin, COIN_R + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, COIN_R + 2);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, COIN_R);
    g.fillStyle(shade(COLOUR.sunnyGold, 1.25), 1).fillCircle(-3, -3, COIN_R * 0.55);
    g.lineStyle(2, shade(COLOUR.sunnyGold, 0.7), 1).strokeCircle(0, 0, COIN_R * 0.65);
  });
  bakeGraphics(scene, ART.bag, BAG_R + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 2, BAG_R + 2);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.85), 1).fillCircle(0, 2, BAG_R);
    g.fillStyle(COLOUR.ink, 1).fillRect(-5, -BAG_R - 3, 10, 7);
  });
  bakeGraphics(scene, ART.blades, BLADES_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.85).fillCircle(0, 0, BLADES_R + 3);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, BLADES_R - 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.fillStyle(i % 2 ? COLOUR.heatOrange : COLOUR.grannyPink, 1);
      g.slice(0, 0, BLADES_R - 8, a, a + Math.PI / 6, false).fillPath();
    }
  });
  bakeGraphics(scene, ART.cross, CROSS_R + 6, (g) => {
    g.lineStyle(7, COLOUR.ink, 1).strokeCircle(0, 0, CROSS_R);
    g.lineStyle(4, 0xffffff, 1).strokeCircle(0, 0, CROSS_R);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const x0 = Math.cos(a) * (CROSS_R - 8);
      const y0 = Math.sin(a) * (CROSS_R - 8);
      const x1 = Math.cos(a) * (CROSS_R + 6);
      const y1 = Math.sin(a) * (CROSS_R + 6);
      g.lineStyle(7, COLOUR.ink, 1).lineBetween(x0, y0, x1, y1);
      g.lineStyle(4, COLOUR.heatOrange, 1).lineBetween(x0, y0, x1, y1);
    }
    g.fillStyle(COLOUR.heatOrange, 1).fillCircle(0, 0, 4);
  });
  bakeGraphics(scene, ART.missile, MISSILE_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, MISSILE_R + 2);
    g.fillStyle(COLOUR.danger, 1).fillCircle(0, 0, MISSILE_R);
    g.fillStyle(COLOUR.heatOrange, 1).fillCircle(-4, -4, MISSILE_R * 0.6);
    g.fillStyle(0xffffff, 0.9).fillCircle(-9, -10, 6);
  });
  bakeGraphics(scene, ART.peg, 20, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-7, -18, 14, 36, 4);
    g.fillStyle(0xc98a4b, 1).fillRoundedRect(-5, -16, 10, 32, 3);
    g.fillStyle(COLOUR.ink, 1).fillRect(-5, -2, 10, 3);
  });
  bakeGraphics(scene, ART.spark, 14, (g) => {
    g.fillStyle(0xffffff, 1).fillTriangle(0, -13, 4, 0, -4, 0).fillTriangle(0, 13, 4, 0, -4, 0);
    g.fillTriangle(-13, 0, 0, 4, 0, -4).fillTriangle(13, 0, 0, 4, 0, -4);
  });
  bakeGraphics(scene, ART.halo, HALO_R, (g) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillStyle(0xffffff, 0.85).fillTriangle(
        Math.cos(a - 0.12) * HALO_R * 0.4,
        Math.sin(a - 0.12) * HALO_R * 0.4,
        Math.cos(a + 0.12) * HALO_R * 0.4,
        Math.sin(a + 0.12) * HALO_R * 0.4,
        Math.cos(a) * HALO_R,
        Math.sin(a) * HALO_R,
      );
    }
    g.fillStyle(0xffffff, 0.6).fillCircle(0, 0, HALO_R * 0.5);
  });
  paintGlowAndVignette(scene, { key: ART.glow, r: 120 }, { key: ART.vignette, r: 320 });
  bakeGraphics(scene, ART.vignette, 320, (g) => {
    const bands = 12;
    for (let i = 0; i < bands; i++) {
      const k = i / bands;
      g.lineStyle(320 / bands + 2, COLOUR.ink, Math.pow(k, 2.2) * 0.9).strokeCircle(
        0,
        0,
        320 * (0.45 + 0.55 * k),
      );
    }
  });
  bakeGraphics(scene, ART.glow, 120, (g) => {
    for (let i = 8; i >= 1; i--) g.fillStyle(0xffffff, 0.09).fillCircle(0, 0, (120 * i) / 8);
  });
  bakeGraphics(scene, ART.white, 4, (g) => {
    g.fillStyle(0xffffff, 1).fillRect(-4, -4, 8, 8);
  });
  bakeGraphics(scene, ART.dim, 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRect(-4, -4, 8, 8);
  });
  bakeBombArt(scene);
}
