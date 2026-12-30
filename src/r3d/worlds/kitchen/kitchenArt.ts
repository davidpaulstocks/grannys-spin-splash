/** The Kitchen's pictures: everything is painted on canvases at load (nothing is downloaded) and made into textures. */

import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
} from 'three';

import { dice } from '../../diorama/stageMotion';
import type { StageArt } from '../../diorama/stageArt';
import { makeCanvas } from '../../look/ground/lookAtlas';
import { KITCHEN_SEED } from './kitchen.data';
import { KITCHEN_SPRITES, KITCHEN_BOXES, SHEET_H, SHEET_W } from './kitchenSheet.data';
import { cabA, cabB, cabC, cabD, upA, upB, windowArt } from './paint/furniture';
import {
  breadbin,
  fruit,
  hLadle,
  hPan,
  jars,
  kettle,
  pot,
  toaster,
  utensils,
} from './paint/things';
import { bin, clock, hColander, hWhisk, rail, stackpots, stool, towel } from './paint/thingsB';
import { basket, eggshell, hole, mouse, peas, broom, rug, sack, steam } from './paint/thingsC';
import { floorTile, wallTile } from './paint/tiles';
import type { C } from './paint/brush';

type Painter = (c: C, w: number, h: number) => void;

const PAINTERS: Readonly<Record<string, Painter>> = {
  cabA,
  cabB,
  cabC,
  cabD,
  upA,
  upB,
  window: windowArt,
  kettle,
  jars,
  utensils,
  fruit,
  toaster,
  breadbin,
  pot,
  hPan,
  hLadle,
  hWhisk,
  hColander,
  towel,
  rail,
  clock,
  stool,
  bin,
  stackpots,
  sack,
  basket,
  broom,
  rug,
  peas,
  eggshell,
  steam,
  mouse,
  hole,
};

function texture(canvas: HTMLCanvasElement, repeat: boolean): CanvasTexture {
  const t = new CanvasTexture(canvas);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** The set's one sheet as a canvas. */
export function paintSheet(): HTMLCanvasElement | null {
  const sheet = makeCanvas(SHEET_W, SHEET_H);
  const out = sheet?.getContext('2d');
  if (!sheet || !out) return null;
  for (const s of KITCHEN_SPRITES) {
    const paint = PAINTERS[s.name];
    const box = KITCHEN_BOXES[s.name];
    const tile = makeCanvas(s.w, s.h);
    const ctx = tile?.getContext('2d');
    if (!paint || !box || !tile || !ctx) continue;
    paint(ctx, s.w, s.h);
    out.drawImage(tile, box[0], box[1]);
  }
  return sheet;
}

/** A small picture of one sprite alone (for the scenery that moves on its own: the mouse, the steam). */
export function spriteTexture(name: string): CanvasTexture | null {
  const paint = PAINTERS[name];
  const s = KITCHEN_SPRITES.find((q) => q.name === name);
  const tile = s ? makeCanvas(s.w, s.h) : null;
  const ctx = tile?.getContext('2d');
  if (!paint || !s || !tile || !ctx) return null;
  paint(ctx, s.w, s.h);
  const t = texture(tile, false);
  t.flipY = true;
  return t;
}

/** The set's pictures: the wall tile is the atlas, the lino the floor, the sheet the look, a pixel the props. */
export async function loadKitchenArt(): Promise<StageArt> {
  const r = dice(KITCHEN_SEED);
  const wall = makeCanvas(256, 256);
  const floor = makeCanvas(256, 256);
  const sheet = paintSheet();
  const px = makeCanvas(2, 2);
  const wc = wall?.getContext('2d');
  const fc = floor?.getContext('2d');
  if (!wall || !floor || !sheet || !px || !wc || !fc) throw new Error('kitchen: no canvas');
  wallTile(wc, 256, r);
  floorTile(fc, 256, r);
  return {
    flats: new Map(),
    atlas: texture(wall, true),
    grass: texture(floor, true),
    props: texture(px, false),
    look: texture(sheet, false),
  };
}
