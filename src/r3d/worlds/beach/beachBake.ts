/** Paints the Beach's pictures on canvases at load (nothing is downloaded): the summer sky, the rippled sand and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, SAND, SHEET, type BeachProp } from './beach.data';
import * as B from './beachPaint';
import * as S from './seaPaint';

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
const DRAWS: Readonly<Record<BeachProp, Draw>> = {
  trunk: B.trunk,
  frond: B.frond,
  nuts: B.nuts,
  buoy: S.buoy,
  hut_a: B.hutA,
  hut_b: B.hutB,
  hut_c: B.hutC,
  hut_side: B.hutSide,
  hut_roof: B.hutRoof,
  boat: S.boat,
  sparkle: S.sparkle,
  piper_a: S.piperA,
  piper_b: S.piperB,
  crest: S.crest,
  lace: S.lace,
  veil: S.veil,
  lighthouse: S.lighthouse,
  rail: S.rail,
  deck: S.deck,
  leg: S.leg,
  kiosk: S.kiosk,
  lookout: B.lookout,
  windbreak: B.windbreak,
  stake: B.stake,
  deckchair: B.deckchair,
  sandcastle: B.sandcastle,
  towel_a: B.towelA,
  towel_b: B.towelB,
  icebox: B.icebox,
  bucket: B.bucket,
  shells: B.shells,
  tuft: B.tuft,
  prints: B.prints,
};
/** Strips and walls that meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<BeachProp> = new Set(['hut_side', 'hut_roof', 'crest', 'lace', 'veil', 'rail', 'deck', 'leg', 'windbreak', 'trunk']);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as BeachProp[]) {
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

/** One tile of sand: warm gold, wind ripples that meet themselves at the edges, grains and a few shell crumbs. */
export function bakeSand(scale: number): Texture {
  const t = SAND.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#f7d793';
  g.fillRect(0, 0, t, t);
  const turn = (Math.PI * 2) / t;
  for (let i = 0; i < 8; i++) {
    const y = ((i + 0.5) * t) / 8;
    for (const [dy, col, wide] of [[0, 'rgba(214,160,92,0.34)', 7], [-7, 'rgba(255,246,212,0.6)', 5]] as const) {
      g.strokeStyle = col;
      g.lineWidth = wide;
      g.beginPath();
      for (let x = -8; x <= t + 8; x += 8)
        g.lineTo(x, y + dy + 6 * Math.sin(x * turn + i) + 3 * Math.sin(x * turn * 3 + i * 2.1));
      g.stroke();
    }
  }
  const r = seeded(23);
  for (let i = 0; i < 520; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,250,226,0.6)' : 'rgba(178,120,66,0.3)';
    g.fillRect(r() * t, r() * t, 1.8, 1.8);
  }
  return textureOf(c, true);
}

/** The sky of a hot clear noon: strong blue going milky over the sea, a few fat clouds lit cream and peach. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [k, col] of [[0, '#3f9fe8'], [0.18, '#6fbff2'], [0.34, '#a9dcf7'], [0.46, '#e2f4f8'], [1, '#eef8f6']] as const) sky.addColorStop(k, col);
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const puff = (cx: number, cy: number, w: number): void => {
    for (const [dy, col] of [[6, 'rgba(250,206,178,0.8)'], [0, 'rgba(255,252,242,0.97)']] as const) {
      g.fillStyle = col;
      for (const [k, q] of [[-0.42, 0.13], [-0.2, 0.2], [0.04, 0.27], [0.27, 0.19], [0.46, 0.11]] as const) {
        g.beginPath();
        g.ellipse(cx + k * w, cy - q * w * 0.35 + dy, q * w, q * w * 0.62, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  puff(110, 112, 90);
  puff(320, 84, 110);
  puff(452, 142, 72);
  puff(214, 166, 54);
  puff(36, 172, 60);
  return textureOf(c, false);
}
