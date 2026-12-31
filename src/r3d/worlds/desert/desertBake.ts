/** Paints the Desert's three pictures on canvases at load (nothing is downloaded): the sundown sky, the rippled sand and the sheet of things. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import * as O from './desertOasis';
import * as S from './desertSurfaces';
import * as T from './desertThings';
import { BOXES, SAND, SHEET, type DesertProp } from './desert.data';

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
const DRAWS: Readonly<Record<DesertProp, Draw>> = {
  palm_a: (c, x, y, w, h) => O.palm(c, x, y, w, h, 1),
  palm_b: (c, x, y, w, h) => O.palm(c, x, y, w, h, -1),
  tent: S.tentFront,
  valance: S.valance,
  sun: T.sun,
  rock: S.rock,
  stone: S.stone,
  brick: S.brick,
  pool: O.pool,
  head: T.head,
  pots: T.pots,
  camp: T.camp,
  bush: O.bush,
  reeds: O.reeds,
  print: S.print,
  lanterns: T.lanterns,
  sign: T.sign,
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<DesertProp> = new Set(['tent', 'valance', 'rock', 'stone', 'brick']);


/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as DesertProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 4;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One tile of the sand: broad soft hollows, wind ripples with a lit lip and a rose shade, a few pebbles. It wraps. */
export function bakeSand(scale: number): Texture {
  const t = SAND.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#f2c0a0';
  g.fillRect(0, 0, t, t);
  const r = seeded(61);
  /** Draws a mark again over each side it crosses, so the tile has no seam. */
  const wrap = (x: number, y: number, reach: number, f: (x: number, y: number) => void): void => {
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t])
        if (x + dx > -reach && x + dx < t + reach && y + dy > -reach && y + dy < t + reach)
          f(x + dx, y + dy);
  };
  for (let i = 0; i < 40; i++) {
    const w = 40 + r() * 80;
    const col = r() < 0.5 ? 'rgba(255,226,184,0.34)' : 'rgba(214,134,122,0.17)';
    wrap(r() * t, r() * t, w, (x, y) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, w, w * 0.4, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  // Wind ripples: short bowed crests, each with a rose hollow under it, thick in the middle and gone at the ends.
  for (let i = 0; i < 92; i++) {
    const [w, bow, tilt] = [30 + r() * 52, 7 + r() * 9, (r() - 0.62) * 0.5];
    const row = (Math.floor(r() * 26) / 26) * t;
    wrap(r() * t, row, w + 20, (x, y) => {
      g.save();
      g.translate(x, y);
      g.rotate(tilt);
      for (const [dy, thick, col] of [
        [4, 7, 'rgba(204,112,110,0.26)'],
        [0, 4.4, 'rgba(255,238,206,0.72)'],
      ] as const) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(-w, dy + bow);
        g.quadraticCurveTo(0, dy - bow - thick, w, dy + bow);
        g.quadraticCurveTo(0, dy - bow + thick, -w, dy + bow);
        g.fill();
      }
      g.restore();
    });
  }
  for (let i = 0; i < 16; i++) {
    const s = 2.5 + r() * 4;
    wrap(r() * t, r() * t, 14, (x, y) => {
      g.fillStyle = 'rgba(130,62,90,0.28)';
      g.beginPath();
      g.ellipse(x + s * 0.5, y + s * 0.4, s * 1.25, s * 0.75, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = i % 2 ? '#d89a86' : '#e8b48e';
      g.beginPath();
      g.ellipse(x, y, s, s * 0.7, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  return textureOf(c, true);
}

/** Sundown over the dunes: violet overhead, rose, coral, then gold where the sun is, with long lit streaks. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [at, col] of [[0, '#5a63c8'], [0.12, '#8f7ede'], [0.24, '#e08fc6'], [0.35, '#ff9d92'], [0.45, '#ffbc7c'], [0.55, '#ffd890'], [1, '#ffe3b0']] as const) sky.addColorStop(at, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(83);
  for (let i = 0; i < 18; i++) {
    const [cx, cy, w] = [r() * SKY_PX, 20 + r() * 190, 50 + r() * 120];
    for (const [dy, col] of [[4, 'rgba(178,84,156,0.3)'], [0, 'rgba(255,214,186,0.6)']] as const)
      for (let k = 0; k < 5; k++) {
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(cx + (k - 2) * w * 0.26, cy + dy + (k % 2) * 2, w * 0.24, Math.max(1.8, w * (0.045 - Math.abs(k - 2) * 0.012)), 0, 0, Math.PI * 2);
        g.fill();
      }
  }
  // The first stars.
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(255,248,226,${0.4 + r() * 0.5})`;
    g.beginPath();
    g.arc(r() * SKY_PX, r() * 70, 0.8 + r() * 1.1, 0, Math.PI * 2);
    g.fill();
  }
  return textureOf(c, false);
}

/** One small picture for the life of the place (a camel at each step, a ring on the water, the shimmer over hot sand), for a plain sprite: the right way up, in the screen's own colours. */
export function bakeOne(what: 'camel' | 'camel2' | 'ring' | 'shimmer', w: number, h: number): Texture {
  const { c, g } = canvasOf(w, h);
  if (what === 'ring') {
    g.strokeStyle = 'rgba(255,250,230,0.95)';
    g.lineWidth = w * 0.045;
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * 0.45, h * 0.42, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (what === 'shimmer') shimmer(g, w, h);
  else T.camel(g, 2, 2, w - 4, h - 4, what === 'camel' ? 0 : 1, '#2fb0a6');
  const t = textureOf(c, what === 'shimmer');
  t.flipY = true;
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Bright wavering streaks that fade out above and below; it wraps from side to side. */
function shimmer(g: Ctx, w: number, h: number): void {
  const turn = (Math.PI * 2) / w;
  for (let i = 0; i < 9; i++) {
    const k = (i + 0.5) / 9;
    const fade = Math.sin(k * Math.PI);
    for (let x = 0; x < w; x += 4) {
      const on = Math.max(0, Math.sin(x * turn * (2 + (i % 3)) + i * 2.1));
      g.strokeStyle = `rgba(255,244,222,${0.75 * fade * on})`;
      g.lineWidth = 2.4;
      const y = (q: number): number => k * h + Math.sin(q * turn * (3 + (i % 2)) + i) * 3;
      g.beginPath();
      g.moveTo(x, y(x));
      g.lineTo(x + 4.4, y(x + 4.4));
      g.stroke();
    }
  }
}
