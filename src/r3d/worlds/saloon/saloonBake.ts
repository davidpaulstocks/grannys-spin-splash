/** Paints the Wild West's three pictures on canvases at load (nothing is downloaded): the sundown sky, the dusty street and the sheet of things. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import * as F from './saloonFronts';
import * as P from './saloonParts';
import * as T from './saloonThings';
import { BOXES, SHEET, STREET, type SaloonProp } from './saloon.data';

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
const DRAWS: Readonly<Record<SaloonProp, Draw>> = {
  saloon: F.saloon,
  store: F.store,
  bank: F.bank,
  hotel: F.hotel,
  livery: F.livery,
  planks: P.planks,
  roof: P.roof,
  deck: P.deck,
  awning_red: (c, x, y, w, h) => P.awning(c, x, y, w, h, '#d9564e'),
  awning_teal: (c, x, y, w, h) => P.awning(c, x, y, w, h, '#4fa8a4'),
  awning_gold: (c, x, y, w, h) => P.awning(c, x, y, w, h, '#eda63c'),
  skirt_red: (c, x, y, w, h) => P.skirt(c, x, y, w, h, '#d9564e'),
  skirt_teal: (c, x, y, w, h) => P.skirt(c, x, y, w, h, '#4fa8a4'),
  post: P.post,
  mesa_a: (c, x, y, w, h) => T.mesa(c, x, y, w, h, 3),
  mesa_b: (c, x, y, w, h) => T.mesa(c, x, y, w, h, 11),
  tower: T.tower,
  wagon: T.wagon,
  trough: T.trough,
  hitch: T.hitch,
  barrels: T.barrels,
  wheel: T.wheel,
  cactus: T.cactus,
  bush: T.bush,
  hay: T.hay,
  sacks: T.sacks,
  bunting: P.bunting,
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<SaloonProp> = new Set([
  'planks',
  'roof',
  'deck',
  'awning_red',
  'awning_teal',
  'awning_gold',
]);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as SaloonProp[]) {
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

/** One tile of the street: packed sand, two faint wheel ruts, pebbles with a lit side, straw. It wraps. */
export function bakeStreet(scale: number): Texture {
  const t = STREET.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#ebc6ad';
  g.fillRect(0, 0, t, t);
  const r = seeded(23);
  /** Draws a mark again over each side it crosses, so the tile has no seam. */
  const wrap = (x: number, y: number, reach: number, f: (x: number, y: number) => void): void => {
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t])
        if (x + dx > -reach && x + dx < t + reach && y + dy > -reach && y + dy < t + reach)
          f(x + dx, y + dy);
  };
  for (let i = 0; i < 60; i++) {
    const w = 26 + r() * 70;
    const col = r() < 0.5 ? 'rgba(255,230,204,0.36)' : 'rgba(196,136,122,0.18)';
    wrap(r() * t, r() * t, w, (x, y) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, w, w * 0.36, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  for (const x of [t * 0.3, t * 0.52])
    for (const [w, col] of [
      [40, 'rgba(178,116,108,0.1)'],
      [26, 'rgba(178,116,108,0.13)'],
      [12, 'rgba(158,96,98,0.14)'],
    ] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let y = -8; y <= t + 8; y += 8) g.lineTo(x + Math.sin((y / t) * Math.PI * 2) * 2, y);
      g.stroke();
    }
  for (let i = 0; i < 34; i++) {
    const s = 2 + r() * 5;
    const col = ['#cfa08c', '#bd8f88', '#dcb79e'][Math.floor(r() * 3)] as string;
    wrap(r() * t, r() * t, 14, (x, y) => {
      g.fillStyle = 'rgba(110,62,84,0.26)';
      g.beginPath();
      g.ellipse(x + s * 0.4, y + s * 0.4, s * 1.2, s * 0.75, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, s, s * 0.7, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,238,206,0.6)';
      g.beginPath();
      g.ellipse(x - s * 0.3, y - s * 0.25, s * 0.42, s * 0.22, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  g.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI;
    const l = 5 + r() * 10;
    g.strokeStyle = r() < 0.5 ? 'rgba(255,232,170,0.6)' : 'rgba(176,118,70,0.4)';
    wrap(r() * t, r() * t, 16, (x, y) => {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6);
      g.stroke();
    });
  }
  return textureOf(c, true);
}

/** Sundown over the desert: blue going rose and gold, a big low sun, long lit clouds. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  sky.addColorStop(0, '#5f9ae0');
  sky.addColorStop(0.17, '#9cbdf0');
  sky.addColorStop(0.28, '#f4c4cc');
  sky.addColorStop(0.38, '#ffcb98');
  sky.addColorStop(0.5, '#ffdf9c');
  sky.addColorStop(1, '#ffe9bd');
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(47);
  for (let i = 0; i < 12; i++) {
    const cx = r() * SKY_PX;
    const cy = 26 + r() * 150;
    const w = 60 + r() * 100;
    for (const [dy, col] of [
      [4, 'rgba(226,128,140,0.36)'],
      [0, 'rgba(255,240,212,0.55)'],
    ] as const)
      for (let k = 0; k < 6; k++) {
        const rad = w * (0.2 - Math.abs(k - 2.5) * 0.045);
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(cx + (k - 2.5) * w * 0.28, cy + dy, w * 0.22, Math.max(2.5, rad * 0.32), 0, 0, Math.PI * 2);
        g.fill();
      }
  }
  return textureOf(c, false);
}

/** One small picture for the life of the place (a leaf of the swing doors, a tumbleweed), for a plain sprite: the right way up, in the screen's own colours. */
export function bakeOne(what: 'leaf' | 'weed', w: number, h: number): Texture {
  const { c, g } = canvasOf(w, h);
  if (what === 'leaf') P.leaf(g, 3, 3, w - 6, h - 6);
  else T.weed(g, 3, 3, w - 6, h - 6);
  const t = textureOf(c, false);
  t.flipY = true;
  t.colorSpace = SRGBColorSpace;
  return t;
}
