/** Paints the Bowling Alley's three pictures on canvases at load: the atlas of things, the approach's boards and the teal wall. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, shade, type Ctx } from '../toyshop/toyDraw';
import * as N from './bowlNeon';
import * as W from './bowlProps1';
import * as P from './bowlProps2';
import { BOARDS, BOWL_BOXES, BOWL_SIZE, WALL, type BowlProp } from './bowling.data';

type Draw = (g: Ctx, x: number, y: number, w: number, h: number) => void;

const BALLS = { ball_pink: '#f0608f', ball_blue: '#3f8fd0', ball_gold: '#f2a92e', ball_mint: '#4fbf98' } as const;

/** How each box is painted. */
const PAINT: Readonly<Record<BowlProp, Draw>> = {
  mask_a: (g, x, y, w, h) => W.mask(g, x, y, w, h, 0),
  mask_b: (g, x, y, w, h) => W.mask(g, x, y, w, h, 1),
  mask_c: (g, x, y, w, h) => W.mask(g, x, y, w, h, 2),
  monitor: W.monitor,
  post: W.post,
  pit: W.pit,
  sign: N.sign,
  boomer_a: (g, x, y, w, h) => N.boomerang(g, x, y, w, h, '#ff7fae', true),
  boomer_b: (g, x, y, w, h) => N.boomerang(g, x, y, w, h, '#8fe3c4', false),
  burst: N.burst,
  diamond: N.diamond,
  lamp: N.lamp,
  pin: (g, x, y, w, h) => W.pin(g, x, y, w, h, 5),
  ball_pink: (g, x, y, w, h) => P.bowl(g, x, y, w, h, BALLS.ball_pink),
  ball_blue: (g, x, y, w, h) => P.bowl(g, x, y, w, h, BALLS.ball_blue),
  ball_gold: (g, x, y, w, h) => P.bowl(g, x, y, w, h, BALLS.ball_gold),
  ball_mint: (g, x, y, w, h) => P.bowl(g, x, y, w, h, BALLS.ball_mint),
  pin_down: (g, x, y, w, h) => {
    g.translate(x, y + h);
    g.rotate(-Math.PI / 2);
    W.pin(g, 0, 0, h, w, 5);
  },
  rack: P.rack,
  feeder: P.feeder,
  seat: P.seat,
  table: P.table,
  shoes: P.shoes,
  bag: P.bag,
  lane: W.lane,
  decal: P.decal,
  towel: P.towel,
};

function canvasOf(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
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

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeBowlAtlas(scale: number): Texture {
  const { c, g } = canvasOf(BOWL_SIZE.w * scale, BOWL_SIZE.h * scale);
  g.scale(scale, scale);
  const pad = 6;
  for (const id of Object.keys(BOWL_BOXES) as BowlProp[]) {
    const [x, y, w, h] = BOWL_BOXES[id];
    g.save();
    // Nothing may spill into a neighbour's box.
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    PAINT[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One small picture alone, for what the life moves (the pins, the rolling ball). */
export function bakeOne(id: BowlProp, px: number): Texture {
  const [, , w, h] = BOWL_BOXES[id];
  const k = px / h;
  const { c, g } = canvasOf(w * k, px);
  g.scale(k, k);
  PAINT[id](g, 6, 6, w - 12, h - 12);
  const t = textureOf(c, false);
  t.flipY = true;
  return t;
}

/** A soft round glow in one colour, for the breathing neon. */
export function bakeGlow(rgb: string): Texture {
  const { c, g } = canvasOf(64, 64);
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  r.addColorStop(0, `rgba(${rgb},0.9)`);
  r.addColorStop(0.5, `rgba(${rgb},0.3)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return textureOf(c, false);
}

/** The approach: narrow honey boards running toward the eye, polished. */
export function bakeBoards(scale: number): Texture {
  const t = BOARDS.tilePx;
  const { c, g } = canvasOf(t * scale, t * scale);
  g.scale(scale, scale);
  const n = 8;
  const w = t / n;
  const r = seeded(77);
  for (let i = 0; i < n; i++) {
    const x = i * w;
    g.fillStyle = shade('#d99a5b', 0.93 + r() * 0.17);
    g.fillRect(x, 0, w, t);
    g.strokeStyle = 'rgba(130,70,34,0.2)';
    g.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) {
      const gx = x + 4 + r() * (w - 8);
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 3, t * 0.3, gx - 3, t * 0.7, gx, t);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,240,210,0.2)';
    g.fillRect(x + w * 0.24, 0, w * 0.2, t);
    g.fillStyle = 'rgba(96,48,24,0.55)';
    g.fillRect(x, t * (0.15 + r() * 0.7), w, 2);
    g.fillRect(x, 0, 1.7, t);
  }
  return textureOf(c, true);
}

/** The wall, one tile: teal panels with a pale atomic pattern above, a coral band, slatted wood below (the lower quarter). */
export function bakeWall(scale: number): Texture {
  const t = WALL.tile;
  const { c, g } = canvasOf(t * scale, t * scale);
  g.scale(scale, scale);
  g.fillStyle = '#2f8790';
  g.fillRect(0, 0, t, t);
  const r = seeded(12);
  // Wide panels, each its own teal, with a bevelled joint.
  for (let i = 0; i < 4; i++) {
    g.fillStyle = shade('#2f8790', 0.94 + (i % 2) * 0.12);
    g.fillRect((i * t) / 4, 0, t / 4, t * 0.75);
    g.fillStyle = 'rgba(12,40,58,0.4)';
    g.fillRect((i * t) / 4, 0, 2.5, t * 0.75);
    g.fillStyle = 'rgba(220,255,245,0.16)';
    g.fillRect((i * t) / 4 + 3, 0, 2, t * 0.75);
  }
  // The pattern: sprung stars, ovals and boomerangs, faint so that the neon and the gang are what is seen.
  for (let i = 0; i < 16; i++) {
    const x = ((i % 4) + 0.3 + r() * 0.4) * (t / 4);
    const y = (Math.floor(i / 4) + 0.25 + r() * 0.5) * (t * 0.18);
    g.save();
    g.translate(x, y);
    g.rotate(r() * 6.3);
    g.strokeStyle = g.fillStyle = ['rgba(190,240,225,0.2)', 'rgba(255,190,200,0.2)', 'rgba(255,226,160,0.2)'][i % 3] as string;
    g.lineWidth = 3;
    g.beginPath();
    if (i % 3 === 0) for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19); g.lineTo(-Math.cos(a) * 19, -Math.sin(a) * 19); }
    else if (i % 3 === 1) g.ellipse(0, 0, 23, 11, 0, 0, 7);
    else { g.moveTo(-20, -9); g.quadraticCurveTo(18, -11, 10, 19); }
    g.stroke();
    g.restore();
  }
  const y0 = t * 0.75;
  g.fillStyle = '#f2836b';
  g.fillRect(0, y0, t, 14);
  g.fillStyle = '#ffd98c';
  g.fillRect(0, y0 + 16, t, 5);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = shade('#a96a48', 0.88 + r() * 0.24);
    g.fillRect((i * t) / 16, y0 + 22, t / 16, t - y0 - 22);
    g.fillStyle = 'rgba(50,24,34,0.6)';
    g.fillRect((i * t) / 16, y0 + 22, 3.5, t - y0 - 22);
  }
  return textureOf(c, true);
}
