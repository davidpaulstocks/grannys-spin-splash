/** Paints the Mountains' three pictures on canvases at load (nothing is downloaded): the high morning sky, the meadow and the sheet of things. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, MEADOW, SHEET, type MountainProp } from './mountains.data';
import { LAP } from './mtKit';
import * as H from './mtPaintHouse';
import * as L from './mtPaintLand';
import * as P from './mtPaintPlants';
import * as T from './mtPaintThings';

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
/** A strip that repeats is painted inside its lap. */
const strip =
  (f: Draw): Draw =>
  (c, x, y, w, h) =>
    f(c, x + LAP, y, w - LAP * 2, h);
const DRAWS: Readonly<Record<MountainProp, Draw>> = {
  range: strip(L.range),
  forest: strip(L.forest),
  rim: strip(L.rim),
  front: H.front,
  side: H.side,
  roof: H.roof,
  pine: (c, x, y, w, h) => P.pine(c, x, y, w, h, 5, 6),
  pine_b: (c, x, y, w, h) => P.pine(c, x, y, w, h, 12, 5),
  rock_a: (c, x, y, w, h) => P.boulder(c, x, y, w, h, 4, true),
  rock_b: (c, x, y, w, h) => P.boulder(c, x, y, w, h, 15, false),
  edelweiss: P.edelweiss,
  flowers: P.flowers,
  rail: T.rail,
  sign: T.sign,
  trough: T.trough,
  logs: T.logs,
  pylon: T.pylon,
  gondola: T.gondola,
  cloud: T.cloud,
  shade: (c, x, y, w, h) => T.soft(c, x, y, w, h, '40,62,96'),
  flag_a: (c, x, y, w, h) => T.flag(c, x, y, w, h, '#e8534f'),
  flag_b: (c, x, y, w, h) => T.flag(c, x, y, w, h, '#ffcf4a'),
  puff: (c, x, y, w, h) => T.soft(c, x, y, w, h, '248,250,255'),
  glint: T.glint,
  butterfly: T.butterfly,
};
/** Painted to the box's very sides. */
const EDGE: ReadonlySet<MountainProp> = new Set([
  'range',
  'forest',
  'rim',
  'front',
  'side',
  'roof',
  'gondola',
]);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as MountainProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 3;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One tile of the meadow: fresh short grass, clumps, tiny flowers, a few thin patches of last snow. It wraps. */
export function bakeMeadow(scale: number): Texture {
  const t = MEADOW.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#7fc071';
  g.fillRect(0, 0, t, t);
  const r = seeded(61);
  /** Draws a mark again over each side it crosses, so the tile has no seam. */
  const wrap = (reach: number, f: (x: number, y: number) => void): void => {
    const [x, y] = [r() * t, r() * t];
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t])
        if (x + dx > -reach && x + dx < t + reach && y + dy > -reach && y + dy < t + reach)
          f(x + dx, y + dy);
  };
  const dab = (x: number, y: number, w: number, k: number, col: string): void => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, w, w * k, 0, 0, TAU);
    g.fill();
  };
  for (let i = 0; i < 52; i++) {
    const w = 28 + r() * 70;
    const col = r() < 0.5 ? 'rgba(180,220,126,0.32)' : 'rgba(66,150,112,0.26)';
    wrap(w, (x, y) => dab(x, y, w, 0.42, col));
  }
  for (let i = 0; i < 5; i++) {
    const w = 15 + r() * 18;
    const bits = [...Array(6).keys()].map(
      () => [(r() - 0.5) * w * 1.5, (r() - 0.5) * w * 0.5, w * (0.35 + r() * 0.3)] as const,
    );
    wrap(w * 2, (x, y) => {
      for (const [dx, dy, q] of bits) dab(x + dx + 2, y + dy + 4, q, 0.5, 'rgba(60,110,140,0.34)');
      for (const [dx, dy, q] of bits) dab(x + dx, y + dy, q, 0.5, '#f3f9ff');
    });
  }
  for (let i = 0; i < 90; i++) {
    const s = 5 + r() * 6;
    const col = r() < 0.5 ? 'rgba(66,140,82,0.6)' : 'rgba(214,240,140,0.7)';
    wrap(16, (x, y) => {
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      for (const d of [-1, 0, 1]) {
        g.moveTo(x + d * 2, y);
        g.lineTo(x + d * s * 0.6, y - s);
      }
      g.stroke();
    });
  }
  for (let i = 0; i < 26; i++) {
    const s = 2.4 + r() * 2;
    const col = ['#ffffff', '#ffd95c', '#f7a4c4', '#8fa8ff'][Math.floor(r() * 4)] ?? '#ffffff';
    wrap(12, (x, y) => {
      for (let k = 0; k < 5; k++)
        dab(
          x + Math.cos((k * TAU) / 5) * s,
          y + Math.sin((k * TAU) / 5) * s * 0.7,
          s * 0.72,
          0.8,
          col,
        );
      dab(x, y, s * 0.55, 0.8, col === '#ffd95c' ? '#ff9d3c' : '#ffd95c');
    });
  }
  return textureOf(c, true);
}

/** High mountain air: deep blue overhead, pale and warm at the foot, a few thin streaks. The clouds that drift are the life's. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [at, col] of [
    [0, '#3f97ea'],
    [0.16, '#68b7f6'],
    [0.3, '#a6dafc'],
    [0.42, '#dcf2ff'],
    [0.52, '#fff4dc'],
    [1, '#fff8e8'],
  ] as const)
    sky.addColorStop(at, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(83);
  for (let i = 0; i < 9; i++) {
    const [cx, cy, w] = [r() * SKY_PX, 14 + r() * 130, 60 + r() * 90];
    g.fillStyle = 'rgba(255,255,255,0.26)';
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.ellipse(cx + (k - 1) * w * 0.4, cy - k * 3, w * 0.42, 2.4 + r() * 2.6, -0.06, 0, TAU);
      g.fill();
    }
  }
  return textureOf(c, false);
}
