/** Paints the pictures of Antarctica's stage on canvases at load (nothing is downloaded): the dusk sky, the ice of the floor and the sheet of things. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { glow, seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, SHEET, SHELF, type IceProp } from './antarctica.data';
import * as I from './icePaint';
import * as C from './icePaintCamp';
import * as L from './icePaintShine';
import * as T from './icePaintThings';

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
const DRAWS: Readonly<Record<IceProp, Draw>> = {
  aurora: I.aurora,
  ice: I.ice,
  snow: I.snow,
  blocks: I.blocks,
  arch: I.arch,
  water: I.water,
  gleam: I.gleam,
  drift: I.drift,
  bergs: I.bergs,
  crack: L.crack,
  hole: L.hole,
  track: L.track,
  slider: L.slider,
  stander: L.stander,
  spark: L.spark,
  glow: L.lampGlow,
  puff: L.puff,
  pool: L.pool,
  splash: L.splash,
  shine: L.shine,
  wall: C.wall,
  plank: C.plank,
  roof: C.roof,
  window: C.window,
  door: C.door,
  chimney: C.chimney,
  flag: C.flag,
  pole: C.pole,
  mast: T.mast,
  crate: T.crate,
  barrel: T.barrel,
  sledge: T.sledge,
  signpost: T.signpost,
  lamp: T.lamp,
  cairn: T.cairn,
  rod: T.rod,
};
/** Strips and faces that meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<IceProp> = new Set([
  'aurora',
  'ice',
  'snow',
  'blocks',
  'water',
  'gleam',
  'wall',
  'plank',
  'roof',
  'flag',
  'pole',
]);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as IceProp[]) {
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

/** One tile of the floor: blue ice scoured clean by the wind, snow lying on it in long soft tongues, skate-fine scratches, frost. It meets itself at the edges. */
export function bakeIce(scale: number): Texture {
  const t = SHELF.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#8fc3e8';
  g.fillRect(0, 0, t, t);
  const r = seeded(29);
  /** The same mark on every side of the tile it hangs over. */
  const round = (draw: () => void): void => {
    for (const dx of [-t, 0, t])
      for (const dy of [-t, 0, t]) {
        g.save();
        g.translate(dx, dy);
        draw();
        g.restore();
      }
  };
  for (let i = 0; i < 9; i++) {
    const [x, y, k] = [r() * t, r() * t, 60 + r() * 90];
    round(() => glow(g, x, y, k, i % 2 ? '92,158,220' : '176,226,250', 0.42));
  }
  // Each drift is a heap of lobes, big in its middle and small at its tails: first its blue shadow, a thin veil round it, then the snow.
  for (let i = 0; i < 8; i++) {
    const [x, y, w, h] = [r() * t, r() * t, 60 + r() * 90, 16 + r() * 26];
    const lobes = [...Array(9).keys()].map((j) => {
      const u = j / 4 - 1;
      const k = 1 - 0.72 * Math.abs(u);
      return [
        x + u * w * 1.25,
        y + (r() - 0.5) * h * 1.3,
        (18 + r() * 34) * (0.5 + k * 0.7),
        h * (0.34 + 0.5 * r()) * (0.4 + k * 0.6),
      ] as const;
    });
    round(() => {
      for (const [col, dx, grow] of [
        ['rgba(86,136,206,0.26)', 5, 1.02],
        ['rgba(238,247,255,0.4)', 0, 1.3],
        ['#eef6fe', 0, 1],
      ] as const) {
        g.fillStyle = col;
        g.beginPath();
        for (const [lx, ly, a, b] of lobes) {
          g.moveTo(lx + dx + a * grow, ly + dx);
          g.ellipse(lx + dx, ly + dx, a * grow, b * grow, 0.06, 0, Math.PI * 2);
        }
        g.fill();
      }
    });
  }
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const [x, y, l, a] = [r() * t, r() * t, 40 + r() * 110, -0.3 + r() * 0.6];
    round(() => {
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    });
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
    g.fillRect(r() * t, r() * t, 2, 2);
  }
  return textureOf(c, true);
}

/** The sky at the end of the long dusk: deep blue, a few stars, a band of rose where the sun has just gone. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const down = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [k, col] of [
    [0, '#152a68'],
    [0.14, '#1f4190'],
    [0.27, '#3a6cba'],
    [0.36, '#7a9ad6'],
    [0.43, '#d3a9cf'],
    [0.48, '#ffc9b4'],
    [0.53, '#ffe0c0'],
    [1, '#ffe0c0'],
  ] as const)
    down.addColorStop(k, col);
  g.fillStyle = down;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  glow(g, 130, 262, 170, '255,214,150', 0.8);
  const r = seeded(77);
  for (let i = 0; i < 90; i++) {
    const y = r() * r() * 170;
    g.fillStyle = `rgba(240,248,255,${(0.9 * (1 - y / 180)).toFixed(3)})`;
    g.beginPath();
    g.arc(r() * SKY_PX, y, 0.7 + r() * 1.1, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(255,214,214,${0.1 + r() * 0.16})`;
    g.beginPath();
    g.ellipse(r() * SKY_PX, 196 + r() * 40, 60 + r() * 80, 2 + r() * 4, 0, 0, Math.PI * 2);
    g.fill();
  }
  return textureOf(c, false);
}
