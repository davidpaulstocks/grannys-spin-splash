/** Paints the Stadium's three pictures on canvases at load (nothing is downloaded): the evening sky, the mown grass and the sheet of things. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import * as P from './stadiumProps';
import * as T from './stadiumThings';
import { BOXES, PITCH, SHEET, type StadiumProp } from './stadium.data';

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
const DRAWS: Readonly<Record<StadiumProp, Draw>> = {
  crowd_a: (c, x, y, w, h) => P.crowd(c, x, y, w, h, 12),
  crowd_b: (c, x, y, w, h) => P.crowd(c, x, y, w, h, 25),
  crowd_c: (c, x, y, w, h) => P.crowd(c, x, y, w, h, 38),
  crowd_d: (c, x, y, w, h) => P.crowd(c, x, y, w, h, 51),
  band: P.band,
  net: P.net,
  white: (c, x, y, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(x - 5, y - 5, w + 10, h + 10);
  },
  screen: P.screen,
  pylon: P.pylon,
  bunting: P.bunting,
  ad_ball: (c, x, y, w, h) => P.board(c, x, y, w, h, 'ball'),
  ad_star: (c, x, y, w, h) => P.board(c, x, y, w, h, 'star'),
  ad_note: (c, x, y, w, h) => P.board(c, x, y, w, h, 'note'),
  ad_drop: (c, x, y, w, h) => P.board(c, x, y, w, h, 'drop'),
  ad_boot: (c, x, y, w, h) => P.board(c, x, y, w, h, 'boot'),
  cones: T.cones,
  crate: T.crate,
  camera: T.camera,
  bag: T.bag,
  shelter: T.shelter,
};
/** Strips that must meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<StadiumProp> = new Set([
  'crowd_a',
  'crowd_b',
  'crowd_c',
  'crowd_d',
  'band',
  'net',
]);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as StadiumProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 5;
    g.save();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One tile of the pitch: a light and a dark band of cut grass, with the mower's nap and a few blades. */
export function bakeGrass(scale: number): Texture {
  const t = PITCH.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  const r = seeded(17);
  for (const [i, col] of (['#84d190', '#62b87b'] as const).entries()) {
    g.fillStyle = col;
    g.fillRect((i * t) / 2, 0, t / 2, t);
  }
  for (let i = 0; i < 900; i++) {
    const x = r() * t;
    const y = r() * t;
    const light = r() < 0.5;
    g.strokeStyle = light ? 'rgba(220,255,190,0.22)' : 'rgba(30,100,70,0.17)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 6);
    g.stroke();
  }
  return textureOf(c, true);
}

/** The sky of a match that began at tea time: blue going gold, long lit clouds. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  // The stands cover the lower half: the whole evening is told above them.
  sky.addColorStop(0, '#6fa8e0');
  sky.addColorStop(0.16, '#a9c4ec');
  sky.addColorStop(0.28, '#f6cfc0');
  sky.addColorStop(0.42, '#ffd894');
  sky.addColorStop(1, '#ffe9bd');
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(31);
  for (let i = 0; i < 11; i++) {
    const cx = r() * SKY_PX;
    const cy = 24 + r() * 150;
    const w = 50 + r() * 90;
    for (let k = 0; k < 6; k++) {
      const px0 = cx + (k - 2.5) * w * 0.26;
      const rad = w * (0.2 - Math.abs(k - 2.5) * 0.045);
      g.fillStyle = 'rgba(236,160,160,0.34)';
      g.beginPath();
      g.ellipse(px0, cy + 4, w * 0.2, Math.max(3, rad * 0.4), 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,246,226,0.55)';
      g.beginPath();
      g.ellipse(px0, cy, w * 0.19, Math.max(3, rad * 0.36), 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  return textureOf(c, false);
}

/** A small round picture for the life of the place: a camera's flash, and a jumping fan. */
export function bakeSpark(what: 'flash' | 'fan', seed = 0): Texture {
  const { c, g } = canvasOf(64, 64);
  if (what === 'flash') {
    const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.25, 'rgba(255,255,240,0.8)');
    glow.addColorStop(1, 'rgba(255,255,230,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (const [w, h] of [
      [60, 3],
      [3, 60],
    ] as const)
      g.fillRect(32 - w / 2, 32 - h / 2, w, h);
  } else {
    const cloth = ['#f26b9e', '#fac247', '#4d99db'][seed % 3] as string;
    const skin = ['#facca8', '#6b4533', '#db9e70'][seed % 3] as string;
    g.lineCap = 'round';
    g.lineWidth = 8;
    g.strokeStyle = skin;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(32 + s * 11, 38);
      g.lineTo(32 + s * 21, 8);
      g.stroke();
    }
    g.fillStyle = cloth;
    g.beginPath();
    g.roundRect(18, 32, 28, 40, 9);
    g.fill();
    g.fillStyle = skin;
    g.beginPath();
    g.arc(32, 23, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = cloth;
    g.beginPath();
    g.arc(32, 20, 11.5, Math.PI, 0);
    g.fill();
    g.fillStyle = '#7a2a38';
    g.beginPath();
    g.arc(32, 25, 5, 0, Math.PI);
    g.fill();
  }
  return textureOf(c, false);
}
