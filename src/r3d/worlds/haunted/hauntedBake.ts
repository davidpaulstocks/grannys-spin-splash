/** Paints the Haunted House's pictures on canvases at load (nothing is downloaded): the chequered floor, the sheet of joinery and things, the small live things, and the dark over the ceiling. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { glow, rrPath, seeded, shade, type Ctx } from '../toyshop/toyDraw';
import { BOXES, FLOOR, SHEET, type HauntedProp } from './haunted.data';
import { LIVE, LIVE_SHEET, type LiveThing } from './hauntedCards';
import * as V from './hauntedLive';
import * as N from './hauntedNight';
import * as T from './hauntedThings';
import * as B from './hauntedBoards';
import * as C from './hauntedClutter';
import * as W from './hauntedWalls';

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
const DRAWS: Readonly<Record<HauntedProp, Draw>> = {
  bay_portrait: W.bayPortrait,
  bay_fire: W.bayFire,
  bay_door: W.bayDoor,
  back: W.farWall,
  clock: T.clock,
  armchair: T.armchair,
  stand: T.stand,
  plant: C.plant,
  gramophone: C.gramophone,
  trunk: C.trunk,
  books: C.books,
  web: C.web,
  riser: B.riser,
  tread: B.tread,
  ceiling: B.ceilingBoards,
  newel: B.newel,
  side: B.sideBoards,
};
/** Painted to the box's very sides: they meet their neighbours edge to edge. */
const EDGE: ReadonlySet<HauntedProp> = new Set(['bay_portrait', 'bay_fire', 'bay_door', 'back', 'riser', 'tread', 'ceiling', 'side']);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(SHEET.w * scale, SHEET.h * scale);
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as HauntedProp[]) {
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

/** One tile of the floor: four boards wide, lilac and sea-green squares worn soft, pale enough for every body to read on. It wraps. */
export function bakeFloor(scale: number): Texture {
  const t = FLOOR.tilePx;
  const { c, g } = canvasOf(t * scale, t * scale);
  g.scale(scale, scale);
  g.fillStyle = '#8f83b4';
  g.fillRect(0, 0, t, t);
  const r = seeded(31);
  const n = 4;
  const q = t / n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const [x, y] = [i * q + 2, j * q + 2];
      g.save();
      rrPath(g, x, y, q - 4, q - 4, 7);
      g.fillStyle = shade((i + j) % 2 ? '#d3cae8' : '#a9cfd6', 0.97 + r() * 0.06);
      g.fill();
      g.clip();
      g.fillStyle = 'rgba(255,255,255,0.34)';
      g.fillRect(x, y, q, 4);
      g.fillStyle = 'rgba(80,66,130,0.17)';
      g.fillRect(x, y + q - 10, q, 6);
      for (let k = 0; k < 3; k++) {
        g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(90,76,140,0.12)';
        g.beginPath();
        g.ellipse(x + r() * q, y + r() * q, 12 + r() * 24, 5 + r() * 9, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
  return textureOf(c, true);
}

/** The dark over the ceiling: only ever seen past its edges. */
export function bakeDark(): Texture {
  const { c, g } = canvasOf(SKY_PX, SKY_PX);
  const v = g.createLinearGradient(0, 0, 0, SKY_PX);
  v.addColorStop(0, '#271c48');
  v.addColorStop(1, '#5c4c8c');
  g.fillStyle = v;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  return textureOf(c, false);
}

/** The small live things on one picture (`hauntedCards.ts`). */
export function bakeLive(scale: number): Texture {
  const { c, g } = canvasOf(LIVE_SHEET.w * scale, LIVE_SHEET.h * scale);
  g.scale(scale, scale);
  const draws: Readonly<Record<LiveThing, (c: Ctx, w: number, h: number) => void>> = {
    night: N.night,
    frame: N.frame,
    cloud: N.cloud,
    candle: V.candle,
    flame: V.flame,
    pupil: V.pupil,
    lid: V.lid,
    glow: (k, w) => glow(k, w / 2, w / 2, w / 2 - 2, '255,178,96', 1),
    spook: V.spook,
    fire: V.fire,
    pendulum: V.pendulum,
    pool: N.pool,
    chandelier: V.chandelier,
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
