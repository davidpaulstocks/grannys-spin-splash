/** Paints the Train's pictures on canvases at load (nothing is downloaded): one bay of the wall, the atlas of props, the carpet and the three strips of country. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BAY, COUNTRY, TRAIN_BOXES, TRAIN_CARPET, TRAIN_SIZE, type TrainProp } from './train.data';
import { farStrip, midStrip, nearStrip } from './trainCountry';
import * as T from './trainThings';
import * as W from './trainWall';

function canvasOf(w: number, h: number, scale: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  g.scale(scale, scale);
  return { c, g };
}

function textureOf(c: HTMLCanvasElement, repeatX: boolean, repeatY: boolean): Texture {
  const t = new Texture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeatX) t.wrapS = RepeatWrapping;
  if (repeatY) t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;

/** Who paints each box of the atlas. */
export const TRAIN_DRAW: Readonly<Record<TrainProp, Draw>> = {
  seat_pink: (c, x, y, w, h) => W.seatEnd(c, x, y, w, h, '#f08bab'),
  seat_blue: (c, x, y, w, h) => W.seatEnd(c, x, y, w, h, '#78aee2'),
  seat_orange: (c, x, y, w, h) => W.seatEnd(c, x, y, w, h, '#f6a45e'),
  view: (c, x, y, w, h) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.translate(x, y);
    c.scale(h / COUNTRY.h, h / COUNTRY.h);
    for (const strip of [farStrip, midStrip, nearStrip]) strip(c);
    c.restore();
  },
  table: W.table,
  rack_a: (c, x, y, w, h) => W.rack(c, x, y, w, h, 0),
  rack_b: (c, x, y, w, h) => W.rack(c, x, y, w, h, 1),
  trunks: T.trunks,
  mailbag: T.mailbag,
  churn: T.churn,
  hatbox: T.hatboxes,
  lantern: T.lantern,
  umbrellas: T.umbrellas,
  mat: T.medallion,
  paper: T.newspaper,
  tickets: T.tickets,
};

/** Kept clear round every prop, px (none for what must meet its geometry edge to edge). */
const PAD = 6;
const TIGHT: ReadonlySet<TrainProp> = new Set(['view']);

/** Every prop, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeTrainAtlas(scale: number): Texture {
  const { c, g } = canvasOf(TRAIN_SIZE.w, TRAIN_SIZE.h, scale);
  for (const [id, draw] of Object.entries(TRAIN_DRAW) as [TrainProp, Draw][]) {
    const [x, y, w, h] = TRAIN_BOXES[id];
    const pad = TIGHT.has(id) ? 0 : PAD;
    g.save();
    draw(g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false, false);
}

let bay: Texture | null = null;
/** The bay the stage was painted with last (the moving glass needs its curtains and bars). */
export const bayNow = (): Texture => bay ?? bakeBay(0.7);

/** One bay of the back wall, with its glass left open. */
export function bakeBay(scale: number): Texture {
  const { c, g } = canvasOf(BAY.px, BAY.px * BAY.high, scale);
  W.bay(g, BAY.px, BAY.px * BAY.high);
  bay = textureOf(c, true, false);
  return bay;
}

/** The country: far hills, fields and woods, and what stands beside the line. */
export function bakeCountry(): { far: Texture; mid: Texture; near: Texture } {
  const made = (draw: (c: Ctx) => void): Texture => {
    const { c, g } = canvasOf(COUNTRY.w, COUNTRY.h, 1);
    draw(g);
    return textureOf(c, true, false);
  };
  return { far: made(farStrip), mid: made(midStrip), near: made(nearStrip) };
}

/** The carpet: violet pile with a cream and orange diamond in a trellis. */
export function bakeTrainCarpet(scale: number): Texture {
  const t = TRAIN_CARPET.px;
  const { c, g } = canvasOf(t, t, scale);
  const r = seeded(31);
  g.fillStyle = '#7f78c8';
  g.fillRect(0, 0, t, t);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < t; y += 8) g.fillRect(0, y, t, 3);
  const cell = t / 2;
  const diamond = (x: number, y: number, k: number, col: string): void => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x, y - k);
    g.lineTo(x + k, y);
    g.lineTo(x, y + k);
    g.lineTo(x - k, y);
    g.fill();
  };
  for (let i = -1; i <= 2; i++)
    for (let j = -1; j <= 2; j++) {
      const x = i * cell;
      const y = j * cell;
      g.strokeStyle = 'rgba(58,46,120,0.5)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, y + cell / 2);
      g.lineTo(x + cell / 2, y);
      g.lineTo(x + cell, y + cell / 2);
      g.lineTo(x + cell / 2, y + cell);
      g.closePath();
      g.stroke();
      diamond(x + cell / 2, y + cell / 2, 17, '#5c53ab');
      diamond(x + cell / 2, y + cell / 2, 11, '#f7dfae');
      diamond(x + cell / 2, y + cell / 2, 5, '#f08a4b');
      diamond(x, y, 8, '#f3a9c4');
    }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.1)' : 'rgba(40,28,90,0.14)';
    g.fillRect(r() * t, r() * t, 2, 2);
  }
  return textureOf(c, true, true);
}
