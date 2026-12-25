/**
 * The Encore's baked pictures: the meter's track ring and one gold segment of it (turned in place to make
 * the ring), a note in each family's colour, the sunburst disc behind a face on show, and a soft sparkle
 * for the perk cues. Drawn once (`bake`), nothing traced in play.
 */

import type Phaser from 'phaser';

import { drawNoteIcon } from '../../../ui/icons';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { PerkFamily } from '../bandpower/bandpower.data';
import { FAMILY_TINT } from '../bandpower/perkArt';
import { METER } from './encore.data';

/** The meter ring's baked radius (a face's ring is scaled to it), logical px. */
export const RING_R = 50;
export const RING_TRACK = 'enc_track';
export const RING_SEG = 'enc_seg';
export const RING_GLOW = 'enc_glow';
export const BURST = 'enc_burst';
export const BURST_R = 100;
export const NOTE_R = 26;
export const SPARK = 'enc_spark';
export const ENCORE_ICON = 'enc_icon';
export const ICON_R = 30;

export const noteKey = (f: PerkFamily): string => `enc_note_${f}`;

export function bakeEncore(scene: Phaser.Scene): void {
  const half = RING_R + METER.thick + 6;
  bakeGraphics(scene, RING_TRACK, half, (g) => {
    g.lineStyle(METER.thick + 4, COLOUR.ink, 0.55).strokeCircle(0, 0, RING_R);
    g.lineStyle(METER.thick - 2, COLOUR.cloud, 0.28).strokeCircle(0, 0, RING_R);
  });
  const step = (Math.PI * 2) / METER.segments;
  bakeGraphics(scene, RING_SEG, half, (g) => {
    // One segment, starting at the top, leaving a small gap to the next.
    const a0 = -Math.PI / 2 + step * 0.08;
    const a1 = -Math.PI / 2 + step * 0.92;
    g.lineStyle(METER.thick + 4, COLOUR.ink, 1)
      .beginPath()
      .arc(0, 0, RING_R, a0, a1)
      .strokePath();
    g.lineStyle(METER.thick, COLOUR.sunnyGold, 1)
      .beginPath()
      .arc(0, 0, RING_R, a0, a1)
      .strokePath();
    g.lineStyle(2, COLOUR.cloud, 0.8)
      .beginPath()
      .arc(0, 0, RING_R + 1, a0 + 0.05, a1 - 0.05)
      .strokePath();
  });
  bakeGraphics(scene, RING_GLOW, half + 10, (g) => {
    g.lineStyle(18, COLOUR.sunnyGold, 0.35).strokeCircle(0, 0, RING_R + 2);
    g.lineStyle(8, COLOUR.sunnyGold, 0.9).strokeCircle(0, 0, RING_R);
  });
  for (const f of Object.keys(FAMILY_TINT) as PerkFamily[]) {
    bakeGraphics(scene, noteKey(f), NOTE_R, (g) => {
      g.translateCanvas(2, 2);
      drawNoteIcon(g, 42, COLOUR.ink);
      g.translateCanvas(-2, -2);
      drawNoteIcon(g, 42, COLOUR.ink);
      g.translateCanvas(-1, -1);
      drawNoteIcon(g, 36, FAMILY_TINT[f]);
      g.translateCanvas(1, 1);
      g.fillStyle(COLOUR.cloud, 0.85).fillCircle(-9, 10, 3);
    });
  }
  bakeGraphics(scene, BURST, BURST_R, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 0.9);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = a + Math.PI / 12;
      g.fillTriangle(0, 0, Math.cos(a) * 98, Math.sin(a) * 98, Math.cos(b) * 98, Math.sin(b) * 98);
    }
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 74);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 69);
    g.lineStyle(5, COLOUR.sunnyGold, 1).strokeCircle(0, 0, 63);
  });
  bakeGraphics(scene, ENCORE_ICON, ICON_R, (g) => {
    // The Encore: three notes fanning out of a gold disc.
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, ICON_R - 1);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, ICON_R - 4);
    const tints = [COLOUR.heatOrange, COLOUR.grannyPink, COLOUR.waterBlue];
    [-0.55, 0, 0.55].forEach((a, i) => {
      const x = Math.sin(a) * 12;
      const y = -Math.cos(a) * 8 + 2;
      g.translateCanvas(x, y);
      g.rotateCanvas(a);
      drawNoteIcon(g, 20, COLOUR.ink);
      drawNoteIcon(g, 16, tints[i] ?? COLOUR.cloud);
      g.rotateCanvas(-a);
      g.translateCanvas(-x, -y);
    });
  });
  bakeGraphics(scene, SPARK, 22, (g) => {
    g.fillStyle(COLOUR.cloud, 1);
    g.fillTriangle(-4, 0, 4, 0, 0, -20).fillTriangle(-4, 0, 4, 0, 0, 20);
    g.fillTriangle(0, -4, 0, 4, -20, 0).fillTriangle(0, -4, 0, 4, 20, 0);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 4);
  });
}

/** The Encore's icon (the Band screen's big card shows it: this musician fires the Encore), `px` across. */
export function encoreIcon(
  scene: Phaser.Scene,
  x: number,
  y: number,
  px: number,
): Phaser.GameObjects.Image {
  bakeEncore(scene);
  return scene.add.image(x, y, ENCORE_ICON).setScale((BAKED_SCALE * px) / ICON_R);
}
