/**
 * The Line-Up panel's three picture chips (no words): what the shot does (a pictogram of its payload),
 * what it splashes (a blob in its material's colour) and its tier (pips in the tier's colour). Drawn
 * into one Graphics when the panel changes, never per frame.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { MaterialId, PayloadId } from '../carnival/launchers/catalog.types';

/** A material's splash colour on its chip. */
export const MATERIAL_COLOUR: Readonly<Record<MaterialId, number>> = {
  water: COLOUR.waterBlue,
  bubble: 0xbfe8ff,
  slime: 0x7cd34a,
  jelly: 0xc8a2ff,
  paint: COLOUR.grannyPink,
  confetti: 0xffe14d,
  snow: 0xe8f6ff,
  candy: 0xff9ad5,
  glitter: COLOUR.sunnyGold,
  ink: 0x3a3f8f,
  steam: 0xd8dde6,
  fizz: 0xc98a3a,
  choc: 0x7a4a2a,
  zap: 0xfff07a,
  foam: COLOUR.cloud,
  ice: 0x9fd8f0,
  mud: 0x8a5a2b,
  honey: 0xe0a526,
  lava: COLOUR.heatOrange,
  stardust: 0x4f5bd5,
};

const R = 30;

function chipBack(g: Phaser.GameObjects.Graphics, x: number, y: number, rim: number): void {
  g.fillStyle(COLOUR.ink, 0.9).fillCircle(x, y, R + 3);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(x, y, R);
  g.lineStyle(4, rim, 1).strokeCircle(x, y, R - 2);
}

/** The payload's pictogram, in `c`, centred on (x, y). */
function payloadMark(
  g: Phaser.GameObjects.Graphics,
  p: PayloadId,
  x: number,
  y: number,
  c: number,
): void {
  g.fillStyle(c, 1);
  g.lineStyle(4, c, 1);
  const dot = (dx: number, dy: number, r = 6): void => void g.fillCircle(x + dx, y + dy, r);
  switch (p) {
    case 'triple':
    case 'seeker':
      dot(-12, -6);
      dot(0, -12);
      dot(12, -6);
      return;
    case 'volley':
    case 'rapid':
      for (const dx of [-14, 0, 14]) dot(dx, 0, 5);
      return;
    case 'cluster':
      for (let i = 0; i < 6; i++) dot(Math.cos(i * 1.05) * 14, Math.sin(i * 1.05) * 14, 4);
      dot(0, 0, 5);
      return;
    case 'bouncer':
    case 'pinball':
    case 'boomerang':
      g.beginPath()
        .arc(x - 8, y + 6, 9, Math.PI, 0)
        .strokePath();
      g.beginPath()
        .arc(x + 9, y + 6, 8, Math.PI, 0)
        .strokePath();
      return;
    case 'piercer':
    case 'roller':
    case 'bola':
      g.lineBetween(x - 16, y, x + 12, y);
      g.fillTriangle(x + 18, y, x + 8, y - 8, x + 8, y + 8);
      return;
    case 'puddle':
    case 'sticky':
    case 'rain':
    case 'freeze':
      g.fillEllipse(x, y + 6, 34, 14);
      dot(0, -9, 5);
      return;
    case 'wide':
    case 'wave':
    case 'vortex':
    case 'geyser':
      g.strokeCircle(x, y, 16);
      dot(0, 0, 5);
      return;
    case 'lobber':
    case 'mega':
      g.beginPath()
        .arc(x, y + 12, 16, Math.PI, 0)
        .strokePath();
      dot(0, -6, p === 'mega' ? 9 : 6);
      return;
    default:
      dot(0, 0, 8);
  }
}

/** Draws the three chips at `spots` (payload, material, tier) into `g` (cleared first). */
export function drawChips(
  g: Phaser.GameObjects.Graphics,
  spots: readonly { readonly x: number; readonly y: number }[],
  f: {
    readonly payload: PayloadId;
    readonly material: MaterialId;
    readonly tierColour: number;
    readonly pips: number;
  },
): void {
  g.clear();
  const [a, b, c] = spots;
  if (a) {
    chipBack(g, a.x, a.y, f.tierColour);
    payloadMark(g, f.payload, a.x, a.y, COLOUR.ink);
  }
  if (b) {
    chipBack(g, b.x, b.y, f.tierColour);
    const m = MATERIAL_COLOUR[f.material];
    g.fillStyle(m, 1).fillCircle(b.x, b.y, 13);
    for (let i = 0; i < 6; i++)
      g.fillCircle(b.x + Math.cos(i * 1.05 + 0.3) * 19, b.y + Math.sin(i * 1.05 + 0.3) * 19, 5);
    g.lineStyle(2, COLOUR.ink, 0.5).strokeCircle(b.x, b.y, 13);
  }
  if (c) {
    chipBack(g, c.x, c.y, f.tierColour);
    const n = Math.max(1, Math.min(9, f.pips));
    const cols = n > 5 ? Math.ceil(n / 2) : n;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, n - row * cols);
      const col = i - row * cols;
      const rows = Math.ceil(n / cols);
      g.fillStyle(f.tierColour, 1).fillCircle(
        c.x + (col - (inRow - 1) / 2) * 11,
        c.y + (row - (rows - 1) / 2) * 12,
        4.5,
      );
    }
  }
}
