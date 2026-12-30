/** Paints the Office's three pictures on canvases at load (nothing is downloaded): the atlas of props, the carpet squares and the wall. */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { OFFICE_BOXES, OFFICE_FLOOR, OFFICE_SIZE, OFFICE_WALL, type OfficeProp } from './office.data';
import * as F from './officeFurniture';
import * as R from './officeRoom';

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
export const OFFICE_DRAW: Readonly<Record<OfficeProp, Draw>> = {
  screen_a: (c, x, y, w, h) => R.cubicle(c, x, y, w, h, 'notes'),
  screen_b: (c, x, y, w, h) => R.cubicle(c, x, y, w, h, 'chart'),
  window: R.cityWindow,
  clock: R.wallClock,
  board: R.whiteboard,
  plant: F.plant,
  coats: F.coatStand,
  desk: F.desk,
  cabinet: F.cabinet,
  cooler: F.cooler,
  bin: F.wasteBin,
  papers: F.loosePapers,
  mat: R.mat,
  boxes: F.archiveBoxes,
};

/** Kept clear round every prop, px. */
const PAD = 6;

/** Every prop, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeOfficeAtlas(scale: number): Texture {
  const { c, g } = canvasOf(OFFICE_SIZE.w, OFFICE_SIZE.h, scale);
  for (const [id, draw] of Object.entries(OFFICE_DRAW) as [OfficeProp, Draw][]) {
    const [x, y, w, h] = OFFICE_BOXES[id];
    g.save();
    draw(g, x + PAD, y + PAD, w - PAD * 2, h - PAD * 2);
    g.restore();
  }
  return textureOf(c, false, false);
}

const CARPET = ['#9accd2', '#86bac6'] as const;

/** Carpet squares laid a quarter turn from their neighbours, with a fleck of the wall's peach. */
export function bakeCarpet(scale: number): Texture {
  const t = OFFICE_FLOOR.px;
  const { c, g } = canvasOf(t, t, scale);
  const n = OFFICE_FLOOR.squares;
  const q = t / n;
  const r = seeded(21);
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * q;
    const y = Math.floor(i / n) * q;
    const turned = ((i % n) + Math.floor(i / n)) % 2;
    g.fillStyle = CARPET[turned] ?? CARPET[0];
    g.fillRect(x, y, q, q);
    // The pile: ribs one way, then the other.
    g.fillStyle = 'rgba(40,84,84,0.12)';
    for (let k = 0; k < q; k += 8) {
      if (turned) g.fillRect(x + k, y, 3, q);
      else g.fillRect(x, y + k, q, 3);
    }
    g.strokeStyle = 'rgba(38,72,78,0.42)';
    g.lineWidth = 2;
    g.strokeRect(x, y, q, q);
  }
  for (let i = 0; i < OFFICE_FLOOR.tufts; i++) {
    g.fillStyle = i % 5 ? 'rgba(255,255,255,0.13)' : 'rgba(240,164,120,0.4)';
    g.fillRect(r() * t, r() * t, 2, 2);
  }
  return textureOf(c, true, true);
}

/** The wall: cream panels with fine joints, then a white rail and a peach skirting. */
export function bakeOfficeWall(scale: number): Texture {
  const t = OFFICE_WALL.px;
  const { c, g } = canvasOf(t * 2, t, scale);
  const w = t * 2;
  const rail = t * OFFICE_WALL.rail;
  const fade = g.createLinearGradient(0, 0, 0, rail);
  fade.addColorStop(0, '#f3dcc4');
  fade.addColorStop(1, '#fbf0dc');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, rail);
  for (let i = 0; i < OFFICE_WALL.lines; i++) {
    const x = (i * w) / OFFICE_WALL.lines;
    g.fillStyle = 'rgba(150,104,86,0.3)';
    g.fillRect(x, 0, 2, rail);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillRect(x + 2, 0, 2, rail);
  }
  g.fillStyle = '#f2a583';
  g.fillRect(0, rail, w, t - rail);
  g.fillStyle = '#fffaf0';
  g.fillRect(0, rail, w, 7);
  g.fillStyle = 'rgba(80,44,60,0.55)';
  g.fillRect(0, rail + 7, w, 2);
  return textureOf(c, true, false);
}
