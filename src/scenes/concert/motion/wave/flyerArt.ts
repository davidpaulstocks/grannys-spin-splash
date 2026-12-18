/** The thrown musicians' pictures, baked once: the disc a musician rides on, the sour dud, a trail dot and a gold ring. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { FLYER_DRAW_PX } from './flyer.data';

export const FLYER_KEY = {
  disc: 'fl-disc',
  dud: 'fl-dud',
  dot: 'fl-dot',
  ring: 'fl-ring',
} as const;

const DUD_BODY = 0x8fa08a;
const DUD_SHADE = 0x6f8069;
const RING_PX = 44;

/** Bakes every picture (a no-op once they exist). */
export function bakeFlyerArt(scene: Phaser.Scene): void {
  const r = FLYER_DRAW_PX.lob;
  bakeGraphics(scene, FLYER_KEY.disc, r + 6, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 2, r + 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r + 3);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, r - 3);
  });
  const d = FLYER_DRAW_PX.dud;
  bakeGraphics(scene, FLYER_KEY.dud, d + 8, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 3, (d + 3) * 2, (d + 1) * 2);
    g.fillStyle(DUD_BODY, 1).fillEllipse(0, 0, (d + 1) * 2, (d - 3) * 2);
    g.fillStyle(DUD_SHADE, 1).fillEllipse(-8, 14, d, 12);
    // Droopy closed eyes and a wobbly frown: a soggy sour note, never scary.
    g.lineStyle(4, COLOUR.ink, 1);
    g.beginPath()
      .arc(-13, -4, 7, Math.PI * 0.1, Math.PI * 0.9)
      .strokePath();
    g.beginPath()
      .arc(13, -4, 7, Math.PI * 0.1, Math.PI * 0.9)
      .strokePath();
    g.beginPath()
      .arc(0, 20, 10, Math.PI * 1.15, Math.PI * 1.85)
      .strokePath();
    // The flat sign on top.
    g.lineStyle(4, COLOUR.ink, 1).lineBetween(-4, -34, -4, -14);
    g.lineStyle(4, COLOUR.ink, 1)
      .beginPath()
      .arc(2, -18, 6, -Math.PI / 2, Math.PI / 2)
      .strokePath();
  });
  bakeGraphics(scene, FLYER_KEY.dot, 6, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 3.5);
  });
  bakeGraphics(scene, FLYER_KEY.ring, RING_PX + 6, (g) => {
    g.lineStyle(8, COLOUR.ink, 1).strokeCircle(0, 0, RING_PX);
    g.lineStyle(4, COLOUR.sunnyGold, 1).strokeCircle(0, 0, RING_PX);
  });
}
