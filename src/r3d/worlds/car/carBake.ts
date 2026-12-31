/** Bakes the Car's pictures on canvases at load (nothing is downloaded): the cabin's atlas, the carpet, the lining and dashboard, and what is seen through the glass. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import * as C from './carCabin';
import * as O from './carOutside';
import * as T from './carThings';
import { CARPET, CAR_BOXES, CAR_SIZE, LINING, ROAD, VIEW_BOXES, VIEW_SIZE, type CarProp, type ViewProp } from './car.data';

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;

function canvasOf(w: number, h: number, scale: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  g.scale(scale, scale);
  return { c, g };
}

/** `lit`: for the stage's own shader, which takes colours as painted; else for a plain material. */
function textureOf(c: HTMLCanvasElement, repeatX: boolean, repeatY: boolean, lit: boolean): Texture {
  const t = new Texture(c);
  t.colorSpace = lit ? NoColorSpace : SRGBColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeatX) t.wrapS = RepeatWrapping;
  if (repeatY) t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Who paints each box of the cabin's atlas, and of the outside's. */
export const CAR_DRAW: Readonly<Record<CarProp, Draw>> = {
  seat_l: C.seatLeft,
  seat_r: C.seatRight,
  gauges: C.gauges,
  radio: C.radio,
  vent: C.vent,
  glove: C.glove,
  console: C.consoleFront,
  gear: C.gear,
  cola: T.cola,
  bag: T.bag,
  cooler: T.cooler,
  ball: T.beachBall,
  atlas: T.atlas,
  mat: T.mat,
  wrappers: T.wrappers,
};
export const VIEW_DRAW: Readonly<Record<ViewProp, Draw>> = {
  tree: O.tree,
  pine: O.pine,
  turn: O.turnSign,
  cone_sign: O.coneSign,
  board: O.board,
  bale: O.bale,
  cow: O.cow,
  wheel: O.wheel,
  mirror: O.mirror,
  freshener: O.freshener,
  visor: O.visor,
  pillar: O.pillar,
  glare: O.glare,
};

/** Kept clear round every thing, px. */
const PAD = 6;

function sheet<K extends string>(
  size: { readonly w: number; readonly h: number },
  boxes: Readonly<Record<K, readonly [number, number, number, number]>>,
  draw: Readonly<Record<K, Draw>>,
  scale: number,
  lit: boolean,
): Texture {
  const { c, g } = canvasOf(size.w, size.h, scale);
  for (const id of Object.keys(boxes) as K[]) {
    const [x, y, w, h] = boxes[id];
    g.save();
    draw[id](g, x + PAD, y + PAD, w - PAD * 2, h - PAD * 2);
    g.restore();
  }
  return textureOf(c, false, false, lit);
}
export const bakeCabin = (scale: number): Texture => sheet(CAR_SIZE, CAR_BOXES, CAR_DRAW, scale, true);
export const bakeOutside = (scale: number): Texture => sheet(VIEW_SIZE, VIEW_BOXES, VIEW_DRAW, scale, false);

export function bakeSkyline(scale: number): Texture {
  const { c, g } = canvasOf(1024, 512, scale);
  O.skyline(g, 1024, 512);
  return textureOf(c, true, false, false);
}
export function bakeGround(): Texture {
  const { c, g } = canvasOf(512, 128, 1);
  O.groundTile(g, 512, 128, ROAD.share);
  return textureOf(c, false, true, false);
}

/** Looped carpet, denim with flecks of the seats' coral and of sand. */
export function bakeFloor(scale: number): Texture {
  const t = CARPET.px;
  const { c, g } = canvasOf(t, t, scale);
  g.fillStyle = '#8d97cc';
  g.fillRect(0, 0, t, t);
  // Wide soft ribs that run up the car.
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? 'rgba(52,56,118,0.07)' : 'rgba(255,255,255,0.06)';
    g.fillRect((i * t) / 4, 0, t / 4, t);
    g.fillStyle = 'rgba(48,48,104,0.2)';
    g.fillRect((i * t) / 4, 0, 3, t);
  }
  const r = seeded(33);
  for (let i = 0; i < CARPET.loops; i++) {
    const k = r();
    g.fillStyle = k < 0.06 ? 'rgba(244,150,110,0.34)' : k < 0.12 ? 'rgba(255,232,180,0.34)' : k < 0.56 ? 'rgba(255,255,255,0.09)' : 'rgba(44,44,100,0.1)';
    g.fillRect(r() * t, r() * t, 3, 5);
  }
  return textureOf(c, true, true, true);
}

/** Two bands that repeat sideways: the quilted lining of the roof above, the padded dashboard below. */
export function bakeLining(scale: number): Texture {
  const t = LINING.px;
  const { c, g } = canvasOf(t * 2, t, scale);
  const w = t * 2;
  g.fillStyle = '#f2dcb6';
  g.fillRect(0, 0, w, t / 2);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = 'rgba(140,96,70,0.35)';
    g.fillRect((i * w) / 4, 0, 3, t / 2);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect((i * w) / 4 + 3, 0, 3, t / 2);
  }
  const d = g.createLinearGradient(0, t / 2, 0, t);
  d.addColorStop(0, '#7f95d2');
  d.addColorStop(0.16, '#6078bc');
  d.addColorStop(1, '#475a98');
  g.fillStyle = d;
  g.fillRect(0, t / 2, w, t / 2);
  g.fillStyle = '#f0a868';
  g.fillRect(0, t * 0.575, w, 9);
  g.fillStyle = 'rgba(38,28,60,0.55)';
  g.fillRect(0, t * 0.575 + 9, w, 3);
  g.fillStyle = '#fbe9c8';
  for (let x = 4; x < w; x += 16) g.fillRect(x, t * 0.65, 9, 2.5);
  return textureOf(c, true, false, true);
}
