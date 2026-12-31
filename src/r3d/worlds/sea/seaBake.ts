/** Paints the pictures of the stage Under the Sea on canvases at load (nothing is downloaded): the water, the sand of its floor and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, SAND, SHEET, type SeaProp } from './sea.data';
import * as R from './seaPaintReef';
import * as S from './seaPaintWater';
import * as W from './seaPaintWreck';

export const WATER_PX = 512;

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
const DRAWS: Readonly<Record<SeaProp, Draw>> = {
  hull: W.hull,
  hull_in: W.hullIn,
  deck: W.deck,
  rail: W.rail,
  sail: W.sail,
  mast: W.mast,
  stern: W.stern,
  hole: W.hole,
  kelp: R.kelp,
  weed: R.weed,
  coral_branch: R.coralBranch,
  coral_fan: R.coralFan,
  coral_tube: R.coralTube,
  coral_blue: R.coralBlue,
  coral_brain: R.coralBrain,
  anemone: R.anemone,
  rock: W.rock,
  crust: W.crust,
  chest: W.chest,
  amphora: W.amphora,
  anchor: W.anchor,
  helmet: W.helmet,
  grass: R.grass,
  shells: R.shells,
  star: R.starfish,
  fish_a: S.fishA,
  fish_b: S.fishB,
  whale: S.whale,
  net: S.net,
  ridge: S.ridge,
  bubble: S.bubble,
  glow: S.glow,
  dune: W.dune,
  coins: W.coins,
};
/** Strips and sheets that meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<SeaProp> = new Set(['hull', 'hull_in', 'deck', 'rail', 'mast', 'stern', 'rock', 'crust', 'net', 'ridge', 'glow', 'dune']);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as SeaProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 7;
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

/** One tile of the floor: pale sand with the ripples a current leaves, meeting itself at the edges, grains and shell crumbs. */
export function bakeSand(scale: number): Texture {
  const t = SAND.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#a9bcc0';
  g.fillRect(0, 0, t, t);
  const turn = (Math.PI * 2) / t;
  for (let i = 0; i < 7; i++) {
    const y = ((i + 0.5) * t) / 7;
    for (const [dy, col, wide] of [[0, 'rgba(60,104,150,0.2)', 9], [-9, 'rgba(238,240,216,0.3)', 6]] as const) {
      g.strokeStyle = col;
      g.lineWidth = wide;
      g.beginPath();
      for (let x = -8; x <= t + 8; x += 8) g.lineTo(x, y + dy + 8 * Math.sin(x * turn * 2 + i) + 3 * Math.sin(x * turn * 5 + i * 2.1));
      g.stroke();
    }
  }
  const r = seeded(29);
  for (let i = 0; i < 480; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(240,250,236,0.5)' : 'rgba(120,120,140,0.3)';
    g.fillRect(r() * t, r() * t, 1.8, 1.8);
  }
  return textureOf(c, true);
}

/** The water: all but white where the surface is, through turquoise to a deep blue that glows a little over the sand, with the surface's own ripples at the top. */
export function bakeWater(scale: number): Texture {
  const px = Math.round(WATER_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const down = g.createLinearGradient(0, 0, 0, WATER_PX);
  for (const [k, col] of [[0, '#5fd2ee'], [0.1, '#2fa9e0'], [0.24, '#1a7fcc'], [0.38, '#1560ae'], [0.5, '#1a70bc'], [0.56, '#2c8acb'], [1, '#2c8acb']] as const) down.addColorStop(k, col);
  g.fillStyle = down;
  g.fillRect(0, 0, WATER_PX, WATER_PX);
  const sun = g.createRadialGradient(236, -30, 0, 236, -30, 250);
  sun.addColorStop(0, 'rgba(250,255,250,0.95)');
  sun.addColorStop(0.3, 'rgba(206,250,252,0.6)');
  sun.addColorStop(1, 'rgba(140,226,246,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, WATER_PX, WATER_PX);
  // Shafts standing in the far water; the moving ones in front are the air's, which a slow device goes without.
  for (const [at, half, a] of [[-0.62, 16, 0.3], [-0.34, 26, 0.36], [-0.08, 18, 0.42], [0.14, 30, 0.34], [0.42, 17, 0.36], [0.72, 28, 0.26]] as const) {
    const ray = g.createLinearGradient(0, 0, 0, 268);
    ray.addColorStop(0, `rgba(214,250,255,${a})`);
    ray.addColorStop(1, 'rgba(150,226,250,0)');
    for (const w of [1, 0.55]) {
      g.fillStyle = ray;
      g.beginPath();
      g.moveTo(236 + at * 150 - half * w * 0.4, 0);
      g.lineTo(236 + at * 150 + half * w * 0.4, 0);
      g.lineTo(236 + at * 330 + half * w, 268);
      g.lineTo(236 + at * 330 - half * w, 268);
      g.fill();
    }
  }
  const r = seeded(41);
  for (let i = 0; i < 46; i++) {
    const y = 4 + r() * r() * 90;
    g.fillStyle = `rgba(240,255,255,${(0.5 * (1 - y / 100)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(r() * WATER_PX, y, 14 + r() * 34, 1.6 + r() * 2.6, (r() - 0.5) * 0.1, 0, Math.PI * 2);
    g.fill();
  }
  return textureOf(c, false);
}
