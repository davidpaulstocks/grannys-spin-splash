/** Paints the Jungle's three pictures on canvases at load (nothing is downloaded): the light over the canopy, the mossy floor and the sheet of things; and the small ones its life is made of. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, MOSS, SHEET, type JungleProp } from './jungle.data';
import * as P from './junglePlants';
import * as S from './jungleStones';
import { drawFriend, type Friend } from './jungleFriends';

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
const DRAWS: Readonly<Record<JungleProp, Draw>> = {
  wood_far: P.woodFar,
  wood_mid: P.woodMid,
  fronds: P.fronds,
  tree: P.tree,
  palm: P.palm,
  vine_a: (c, x, y, w, h) => P.vine(c, x, y, w, h, true),
  vine_b: (c, x, y, w, h) => P.vine(c, x, y, w, h, false),
  garland: P.garland,
  leaves: P.leaves,
  banana: P.banana,
  fern: P.fern,
  blooms: P.blooms,
  paradise: P.paradise,
  shroom: P.shroom,
  statue: S.statue,
  pillar: S.pillar,
  rocks: S.rocks,
  course: S.course,
  ledge: S.ledge,
  stair: S.stair,
  shrine: S.shrine,
  flag: S.flag,
  cliff: S.cliff,
  pool: S.pool,
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<JungleProp> = new Set(['wood_far', 'wood_mid', 'course', 'ledge', 'stair', 'flag']);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as JungleProp[]) {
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

/** One tile of the clearing: light moss, clover, short grass, small white stars of flowers. It wraps. */
export function bakeMoss(scale: number): Texture {
  const t = MOSS.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#8ccb78';
  g.fillRect(0, 0, t, t);
  const r = seeded(77);
  /** Draws a mark again over each side it crosses, so the tile has no seam. */
  const wrap = (x: number, y: number, reach: number, f: (x: number, y: number) => void): void => {
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t])
        if (x + dx > -reach && x + dx < t + reach && y + dy > -reach && y + dy < t + reach) f(x + dx, y + dy);
  };
  const dot = (x: number, y: number, a: number, b: number, col: string): void => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    g.fill();
  };
  for (let i = 0; i < 70; i++) {
    const w = 24 + r() * 66;
    const col = r() < 0.55 ? 'rgba(196,234,140,0.32)' : 'rgba(60,154,110,0.22)';
    wrap(r() * t, r() * t, w, (x, y) => dot(x, y, w, w * 0.4, col));
  }
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  for (let i = 0; i < 130; i++) {
    const l = 6 + r() * 8;
    const lean = (r() - 0.5) * 6;
    const col = r() < 0.5 ? 'rgba(222,246,168,0.55)' : 'rgba(62,146,92,0.42)';
    wrap(r() * t, r() * t, 16, (x, y) => {
      g.strokeStyle = col;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x, y - l * 0.6, x + lean, y - l);
      g.stroke();
    });
  }
  for (let i = 0; i < 16; i++) {
    const col = i % 3 ? '#fffdf0' : '#ffd0e6';
    wrap(r() * t, r() * t, 8, (x, y) => {
      for (let k = 0; k < 4; k++) dot(x + Math.cos(k * 1.571) * 3.4, y + Math.sin(k * 1.571) * 2.6, 2.7, 2.2, col);
      dot(x, y, 1.9, 1.7, '#ffcf4a');
    });
  }
  return textureOf(c, true);
}

/** Morning light through the canopy: warm at the upper left, mint and pale lower down, far leaves against it. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  sky.addColorStop(0, '#6fc7c0');
  sky.addColorStop(0.2, '#a5e2c4');
  sky.addColorStop(0.36, '#dcf6c6');
  sky.addColorStop(0.5, '#eafad0');
  sky.addColorStop(1, '#cdeeb9');
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const sun = g.createRadialGradient(170, 130, 8, 170, 130, 190);
  sun.addColorStop(0, 'rgba(255,250,200,0.95)');
  sun.addColorStop(0.3, 'rgba(255,240,160,0.5)');
  sun.addColorStop(1, 'rgba(255,240,160,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(3);
  for (let i = 0; i < 90; i++) {
    const x = r() * SKY_PX;
    const y = r() * r() * 120;
    const q = 14 + r() * 26;
    g.fillStyle = `rgba(${70 + r() * 40},${160 + r() * 30},${128 + r() * 20},${0.12 + r() * 0.16})`;
    g.beginPath();
    g.ellipse(x, y, q, q * 0.55, r() * 3, 0, 7);
    g.fill();
  }
  return textureOf(c, false);
}

/** One small picture for the life of the place, for a plain sprite: the right way up, in the screen's own colours. `repeat`: it runs on for ever (the falling water). */
export function bakeFriend(what: Friend, w: number, h: number, repeat = false): Texture {
  const { c, g } = canvasOf(w, h);
  drawFriend(g, what, w, h);
  const t = textureOf(c, repeat);
  t.flipY = true;
  t.colorSpace = SRGBColorSpace;
  return t;
}
