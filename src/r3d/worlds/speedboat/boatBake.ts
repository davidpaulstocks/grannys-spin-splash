/** Paints the Speedboat's pictures on canvases at load (nothing is downloaded): the evening sky, the teak deck and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import * as B from './boatPaint';
import * as F from './farPaint';
import { BOXES, DECK, SHEET, type BoatProp } from './speedboat.data';
import * as W from './waterPaint';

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
const DRAWS: Readonly<Record<BoatProp, Draw>> = {
  crest: W.crest,
  wash: W.wash,
  streak: W.streak,
  puff: W.puff,
  sparkle: W.sparkle,
  plume: W.plume,
  path: W.path,
  blank: W.blank,
  light: F.light,
  sun: F.sun,
  bridge: F.bridge,
  town: F.town,
  sail: F.sail,
  marker: F.marker,
  wheel: B.wheel,
  flag: B.flag,
  pole: B.pole,
  skis: B.skis,
  screen: B.screen,
  dash: B.dash,
  seat: B.seat,
  rope: B.rope,
  hatch: B.hatch,
  lever: B.lever,
  cleat: B.cleat,
  gunwale: B.gunwale,
  rail: B.rail,
};
/** Strips that meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<BoatProp> = new Set(['crest', 'wash', 'path', 'blank', 'gunwale', 'rail', 'flag']);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as BoatProp[]) {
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

/** One tile of deck: teak planks running fore and aft with pale caulking between them, butt joints, grain, a few drops. */
export function bakeDeck(scale: number): Texture {
  const t = DECK.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  const r = seeded(41);
  const wide = t / DECK.planks;
  const woods = ['#efcdb8', '#e6bfa8', '#f4d6c2', '#e2b79e'];
  for (let i = 0; i < DECK.planks; i++) {
    const x = i * wide;
    g.fillStyle = woods[i % woods.length] ?? '#efcdb8';
    g.fillRect(x, 0, wide, t);
    for (let k = 0; k < 7; k++) {
      const gx = x + 8 + r() * (wide - 16);
      g.strokeStyle = r() < 0.6 ? 'rgba(150,84,52,0.26)' : 'rgba(255,222,184,0.34)';
      g.lineWidth = 1.4 + r() * 1.6;
      const y0 = r() * t;
      const long = 40 + r() * 90;
      for (const d of [0, -t]) {
        g.beginPath();
        g.moveTo(gx, y0 + d);
        g.quadraticCurveTo(gx + 4 * (r() - 0.5), y0 + long / 2 + d, gx, y0 + long + d);
        g.stroke();
      }
    }
    // The butt joint of this run of planks, with its two bungs.
    const jy = ((i * 0.37 + 0.14) % 1) * t;
    g.fillStyle = '#6e4640';
    g.fillRect(x + 3, jy, wide - 6, 3);
    g.fillStyle = 'rgba(120,66,46,0.8)';
    for (const [dx, dy] of [[0.25, -9], [0.75, -9], [0.25, 12], [0.75, 12]] as const) {
      g.beginPath();
      g.arc(x + wide * dx, jy + dy, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Caulking last, over every edge, so the tile meets itself.
  for (let i = 0; i <= DECK.planks; i++) {
    g.fillStyle = '#6e4640';
    g.fillRect(i * wide - 3.2, 0, 6.4, t);
    g.fillStyle = 'rgba(255,240,214,0.75)';
    g.fillRect(i * wide - 1.1, 0, 2.2, t);
  }
  return textureOf(c, true);
}

/** The evening sky: deep blue overhead going rose and gold to the horizon, long streaks of lit cloud. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [k, col] of [[0, '#3c78c8'], [0.14, '#6f9fdc'], [0.26, '#c3b4dc'], [0.36, '#ffbfa6'], [0.46, '#ffd98f'], [1, '#ffe2a8']] as const) sky.addColorStop(k, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(7);
  // Flat evening clouds: a mauve belly, a gold lit under-edge.
  for (const [cx, cy, w] of [[92, 78, 130], [330, 58, 170], [462, 116, 120], [206, 128, 150], [40, 150, 100], [370, 160, 130]] as const) {
    for (const [dy, col] of [[5, 'rgba(255,214,140,0.95)'], [0, 'rgba(255,176,170,0.92)'], [-4, 'rgba(236,196,226,0.85)']] as const) {
      g.fillStyle = col;
      for (let i = 0; i < 6; i++) {
        const k = (i / 5) * 2 - 1;
        g.beginPath();
        g.ellipse(cx + k * w * 0.42, cy + dy + 3 * Math.sin(i * 2 + cx), w * (0.24 - 0.1 * Math.abs(k)), 5 + 5 * (1 - Math.abs(k)) + r(), 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return textureOf(c, false);
}
