/** Paints the Castle's pictures on canvases at load (nothing is downloaded): the flagged floor, the sheet of stone and things, the small live things, and the dark over the roof. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { glow, rrPath, seeded, shade, type Ctx } from '../toyshop/toyDraw';
import { BOXES, FLAGS, SHEET, type CastleProp } from './castle.data';
import { LIVE, LIVE_PX, type LiveThing } from './castleCards';
import * as S from './castleStone';
import * as F from './castleFeast';
import * as V from './castleLive';
import * as T from './castleThings';
import * as W from './castleWall';

export const SKY_PX = 64;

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

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const DRAWS: Readonly<Record<CastleProp, Draw>> = {
  bay_window: S.bayWindow,
  bay_banner: S.bayBanner,
  bay_gate: S.bayGate,
  back: W.farWall,
  column: W.columnFront,
  throne: T.throne,
  armour: T.armour,
  stand: T.stand,
  lances: T.lances,
  table: F.table,
  banner: (c, x, y, w, h) =>
    S.pennant(c, x + w / 2, y + 10, w * 0.4, h * 0.94, '#4f6fc4', '#ffd27a'),
  pool: F.pool,
  barrel: F.barrel,
  chandelier: F.chandelier,
  carpet: F.carpet,
  bunting: F.bunting,
  step: W.stepFront,
  roof: W.roofBoards,
  crest: (c, x, y, w, h) =>
    S.pennant(c, x + w / 2, y + 10, w * 0.36, h * 0.92, '#3f9c8a', '#ffd27a'),
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<CastleProp> = new Set([
  'bay_window',
  'bay_banner',
  'bay_gate',
  'back',
  'column',
  'carpet',
  'step',
  'roof',
  'pool',
]);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(SHEET.w * scale, SHEET.h * scale);
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as CastleProp[]) {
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

/** One tile of the floor: big worn flags, pale enough for every body to read on, a warm one here and a cool one there. It wraps. */
export function bakeFlags(scale: number): Texture {
  const t = FLAGS.tilePx;
  const { c, g } = canvasOf(t * scale, t * scale);
  g.scale(scale, scale);
  g.fillStyle = '#9d8dab';
  g.fillRect(0, 0, t, t);
  const r = seeded(27);
  // Three rows of flags, each row broken elsewhere; the last flag of a row runs on into the next tile.
  const n = 4;
  const q = t / n;
  for (let j = 0; j < n; j++) {
    const cuts = [0, 0.3 + r() * 0.1, 0.62 + r() * 0.1].map((k) => (k + j * 0.17) * t);
    cuts.forEach((from, i) => {
      const to = i < 2 ? (cuts[i + 1] ?? t) : (cuts[0] ?? 0) + t;
      const col = shade(
        ['#d6c8d6', '#dccdd2', '#cdc2da', '#e0d4da'][Math.floor(r() * 4)] ?? '#d6c8d6',
        0.97 + r() * 0.06,
      );
      const marks = [...Array(5).keys()].map(() => [r(), r(), r()] as const);
      for (const dx of [-t, 0]) {
        const [x, y, w, h] = [from + dx + 2.5, j * q + 2.5, to - from - 5, q - 5];
        g.save();
        rrPath(g, x, y, w, h, 9);
        g.fillStyle = col;
        g.fill();
        g.clip();
        g.fillStyle = 'rgba(255,250,255,0.4)';
        g.fillRect(x, y, w, 4);
        g.fillStyle = 'rgba(90,70,120,0.16)';
        g.fillRect(x, y + h - 6, w, 6);
        for (const [a, b, k] of marks) {
          g.fillStyle = k > 0.5 ? 'rgba(255,244,250,0.22)' : 'rgba(120,98,146,0.13)';
          g.beginPath();
          g.ellipse(x + a * w, y + b * h, 14 + k * 30, 6 + k * 12, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
    });
  }
  return textureOf(c, true);
}

/** The dark over the roof: only ever seen past its edges. */
export function bakeDark(): Texture {
  const { c, g } = canvasOf(SKY_PX, SKY_PX);
  const v = g.createLinearGradient(0, 0, 0, SKY_PX);
  v.addColorStop(0, '#2b2246');
  v.addColorStop(1, '#6d5f88');
  g.fillStyle = v;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  return textureOf(c, false);
}

/** The small live things on one picture (`castleCards.ts`). */
export function bakeLive(scale: number): Texture {
  const { c, g } = canvasOf(LIVE_PX * scale, LIVE_PX * scale);
  g.scale(scale, scale);
  const draws: Readonly<Record<LiveThing, (c: Ctx, w: number, h: number) => void>> = {
    gate: V.gate,
    torch: V.torch,
    flame: V.flame,
    glow: (k, w) => glow(k, w / 2, w / 2, w / 2 - 2, '255,170,84', 1),
    peeper: V.peeper,
    swift: V.swift,
    column: (k, w, h) => W.columnFront(k, 0, 0, w, h),
    plain: (k, w, h) => {
      k.fillStyle = '#fff';
      k.fillRect(0, 0, w, h);
    },
  };
  for (const id of Object.keys(LIVE) as LiveThing[]) {
    const [x, y, w, h] = LIVE[id];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    draws[id](g, w, h);
    g.restore();
  }
  return textureOf(c, false);
}
