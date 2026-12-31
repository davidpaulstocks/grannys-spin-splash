/** Paints the Pirate Ship's pictures on canvases at load (nothing is downloaded): the golden evening sky, the deck's planks and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, DECK, SHEET, type ShipProp } from './ship.data';
import * as P from './shipPaint';
import * as S from './shipStores';

export const SKY_PX = 512;

function canvasOf(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  return { c, g };
}

function textureOf(c: HTMLCanvasElement, repeat: boolean): Texture {
  const t = new Texture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const DRAWS: Readonly<Record<ShipProp, Draw>> = {
  sail: P.sail,
  wall: P.wall,
  cap: P.cap,
  yard: P.yard,
  mast: P.mast,
  shroud: P.shroud,
  nest: P.nest,
  pennant: P.pennant,
  flags: P.flags,
  rope: P.cord,
  grate: P.grate,
  chart: P.chart,
  bowsprit: P.bowsprit,
  cannon: S.cannon,
  barrels: S.barrels,
  chest: S.chest,
  balls: S.balls,
  coil: S.coil,
  lantern: S.lantern,
  crate: S.crate,
  bucket: S.bucket,
  island: S.island,
  galleon: S.galleon,
  dolphin: S.dolphin,
  sparkle: S.sparkle,
  crest: S.crest,
  plash: S.plash,
  gull: S.gull,
  flat: S.flat,
  halo: S.halo,
};
/** Strips and walls that meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<ShipProp> = new Set(['wall', 'cap', 'mast', 'flags', 'rope', 'crest', 'flat']);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as ShipProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 6;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  sheet = textureOf(c, false);
  return sheet;
}

/** One tile of deck: seven honey planks running to the bow, their seams tarred, their ends pegged. */
export function bakeDeck(scale: number): Texture {
  const t = DECK.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  const r = seeded(31);
  const cols = ['#f0c48e', '#e8b67e', '#f4cd9a', '#e2ac72', '#edbf88', '#e6b27a', '#f2c892'];
  const n = cols.length;
  const w = t / n;
  cols.forEach((col, i) => {
    const x = i * w;
    g.fillStyle = col;
    g.fillRect(x, 0, w + 1, t);
    // The grain runs the plank's length and meets itself.
    for (let j = 0; j < 7; j++) {
      const u = x + 8 + r() * (w - 16);
      const bend = (r() - 0.5) * 8;
      g.strokeStyle = j % 2 ? 'rgba(160,96,60,0.24)' : 'rgba(255,240,208,0.42)';
      g.lineWidth = 1.6 + r() * 1.8;
      g.beginPath();
      for (let y = 0; y <= t; y += 16) g.lineTo(u + Math.sin((y / t) * Math.PI * 2) * bend, y);
      g.stroke();
    }
    if (i % 3 === 1) {
      const [kx, ky] = [x + w * 0.5, t * (0.2 + r() * 0.6)];
      for (const k of [1, 0.6, 0.28]) {
        g.strokeStyle = 'rgba(150,86,56,0.5)';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(kx, ky, 9 * k, 17 * k, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(255,246,222,0.5)';
    g.fillRect(x + 3, 0, 4, t);
    g.fillStyle = '#7a4a44';
    g.fillRect(x - 2.5, 0, 5, t);
    if (i === 0) g.fillRect(t - 2.5, 0, 5, t);
    // Its end, staggered from its neighbours', with two pegs each side.
    const y = t * ((i * 0.37 + 0.12) % 1);
    g.fillRect(x, y - 2.5, w, 5);
    for (const [px, py] of [[0.26, -15], [0.74, -15], [0.26, 15], [0.74, 15]] as const) {
      g.beginPath();
      g.arc(x + w * px, y + py, 4, 0, Math.PI * 2);
      g.fill();
    }
  });
  return textureOf(c, true);
}

/** The sky of a golden evening at sea: blue over peach over gold, tall clouds lit from the low sun on the right. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [k, col] of [[0, '#3f8fd0'], [0.14, '#6cb2dc'], [0.27, '#b9dbdc'], [0.36, '#ffe3b4'], [0.45, '#ffc98a'], [1, '#ffd9a6']] as const) sky.addColorStop(k, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const sun = g.createRadialGradient(420, 196, 0, 420, 196, 190);
  sun.addColorStop(0, 'rgba(255,248,200,0.95)');
  sun.addColorStop(0.12, 'rgba(255,232,150,0.8)');
  sun.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const puff = (cx: number, cy: number, w: number): void => {
    for (const [dx, dy, col] of [[-3, 6, 'rgba(226,150,150,0.75)'], [0, 0, 'rgba(255,236,206,0.98)'], [5, -4, 'rgba(255,252,236,0.95)']] as const) {
      g.fillStyle = col;
      for (const [k, q] of [[-0.42, 0.12], [-0.2, 0.2], [0.04, 0.27], [0.27, 0.19], [0.46, 0.11]] as const) {
        const m = dy < 0 ? 0.72 : 1;
        g.beginPath();
        g.ellipse(cx + k * w * m + dx, cy - q * w * 0.4 + dy, q * w * m, q * w * 0.66 * m, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  puff(70, 128, 110);
  puff(230, 92, 92);
  puff(330, 160, 70);
  puff(470, 104, 96);
  puff(160, 176, 60);
  return textureOf(c, false);
}
