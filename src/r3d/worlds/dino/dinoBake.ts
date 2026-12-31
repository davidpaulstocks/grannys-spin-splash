/** Paints Dinosaur Valley's three pictures on canvases at load (nothing is downloaded): the evening sky, the trodden earth and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, EARTH, SHEET, type DinoProp } from './dino.data';
import { LAP } from './dinoKit';
import * as P from './dinoPlants';
import * as T from './dinoThings';

export const SKY_PX = 512;
const TAU = Math.PI * 2;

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
const DRAWS: Readonly<Record<DinoProp, Draw>> = {
  frond: P.frond,
  trunk: P.trunk,
  nest: T.nest,
  fern: P.fern,
  horsetail: P.horsetail,
  rock_a: (c, x, y, w, h) => T.rock(c, x, y, w, h, 4),
  rock_b: (c, x, y, w, h) => T.rock(c, x, y, w, h, 15),
  bones: T.bones,
  cycad: P.cycad,
  canopy: (c, x, y, w, h) => P.canopy(c, x + LAP, y, w - LAP * 2, h),
  ridge: (c, x, y, w, h) => P.ridge(c, x + LAP, y, w - LAP * 2, h),
  bloom: P.bloom,
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<DinoProp> = new Set(['trunk', 'canopy', 'ridge']);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as DinoProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 5;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One tile of the valley's floor: warm trodden earth, soft patches, moss, pebbles with a lit side. It wraps. */
export function bakeEarth(scale: number): Texture {
  const t = EARTH.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#dfae93';
  g.fillRect(0, 0, t, t);
  const r = seeded(61);
  /** Draws a mark again over each side it crosses, so the tile has no seam. */
  const wrap = (reach: number, f: (x: number, y: number) => void): void => {
    const [x, y] = [r() * t, r() * t];
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t])
        if (x + dx > -reach && x + dx < t + reach && y + dy > -reach && y + dy < t + reach) f(x + dx, y + dy);
  };
  const dab = (x: number, y: number, w: number, k: number, col: string): void => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, w, w * k, 0, 0, TAU);
    g.fill();
  };
  for (let i = 0; i < 56; i++) {
    const w = 26 + r() * 74;
    const col = r() < 0.5 ? 'rgba(255,220,190,0.32)' : 'rgba(176,112,112,0.17)';
    wrap(w, (x, y) => dab(x, y, w, 0.4, col));
  }
  for (let i = 0; i < 11; i++) {
    const w = 16 + r() * 30;
    const tufts = [...Array(7).keys()].map(() => [(r() - 0.5) * w * 1.5, (r() - 0.5) * w * 0.6, w * (0.3 + r() * 0.3)] as const);
    wrap(w * 1.5, (x, y) => {
      for (const [dx, dy, q] of tufts) dab(x + dx, y + dy, q, 0.6, 'rgba(104,140,104,0.34)');
      for (const [dx, dy, q] of tufts) dab(x + dx - q * 0.2, y + dy - q * 0.15, q * 0.5, 0.5, 'rgba(150,180,122,0.34)');
    });
  }
  for (let i = 0; i < 40; i++) {
    const s = 2.5 + r() * 6;
    const col = ['#c08c80', '#aa7a80', '#d8a78e'][Math.floor(r() * 3)] ?? '#c08c80';
    wrap(16, (x, y) => {
      dab(x + s * 0.4, y + s * 0.4, s * 1.2, 0.62, 'rgba(92,46,80,0.28)');
      dab(x, y, s, 0.7, col);
      dab(x - s * 0.3, y - s * 0.25, s * 0.42, 0.5, 'rgba(255,232,206,0.62)');
    });
  }
  return textureOf(c, true);
}

/** A long warm evening: blue going rose and gold, clouds lit from below by the mountain. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [at, col] of [
    [0, '#6d9fe2'],
    [0.16, '#a9c2f2'],
    [0.28, '#f6c3d2'],
    [0.38, '#ffcaa6'],
    [0.5, '#ffe0a8'],
    [1, '#ffeac6'],
  ] as const)
    sky.addColorStop(at, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(83);
  for (let i = 0; i < 11; i++) {
    const [cx, cy, w] = [r() * SKY_PX, 24 + r() * 150, 56 + r() * 96];
    for (const [dy, col] of [
      [5, 'rgba(238,132,150,0.34)'],
      [0, 'rgba(255,240,222,0.58)'],
    ] as const)
      for (let k = 0; k < 6; k++) {
        const rad = w * (0.22 - Math.abs(k - 2.5) * 0.05);
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(cx + (k - 2.5) * w * 0.26, cy + dy, w * 0.2, Math.max(3, rad * 0.42), 0, 0, TAU);
        g.fill();
      }
  }
  return textureOf(c, false);
}

/** One small picture for the life of the place, for a plain sprite: the right way up, in the screen's own colours. */
export function bakeOne(what: 'puff' | 'crust' | 'egg' | 'tuft' | 'fly', w: number, h: number): Texture {
  const { c, g } = canvasOf(w, h);
  if (what === 'puff') T.puff(g, w, h);
  else if (what === 'crust') T.crust(g, w, h);
  else if (what === 'egg') T.egg(g, w / 2, h / 2, w * 0.42, h * 0.46, '#fff0cf', '#e09a5c', 21);
  else if (what === 'tuft') T.tuft(g, w, h);
  else T.fly(g, w, h);
  const t = textureOf(c, false);
  t.flipY = true;
  t.colorSpace = SRGBColorSpace;
  return t;
}
