/** Paints the ground look's one sheet at load (a canvas, a few milliseconds, no download) and makes it a texture. */

import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace } from 'three';

import { dice } from '../../diorama/stageMotion';
import { LOOK_BOXES, LOOK_SIZE, SPRITES } from './lookAtlas.data';
import { SEED } from './ground.data';
import type { Ctx, Dice } from './paintKit';
import {
  paintClump,
  paintFlower,
  paintPot,
  paintTuft,
  paintTrunk,
  paintBranch,
} from './paintPlants';
import {
  paintDaisyDot,
  paintFallen,
  paintGrain,
  paintMoss,
  paintMush,
  paintPatch,
  paintStone,
  paintTwig,
} from './paintGround';

type Painter = (ctx: Ctx, w: number, h: number, r: Dice) => void;

/** What paints a sprite, by the start of its name. */
function painterFor(name: string): Painter | null {
  const flower = ['poppy', 'daisy', 'butter', 'lavender', 'corn', 'cosmos'];
  if (flower.includes(name)) return (c, w, h, r) => paintFlower(c, name, w, h, r);
  if (name.startsWith('clump')) return paintClump;
  if (name.startsWith('tuft')) return paintTuft;
  if (name.startsWith('stone')) return paintStone;
  if (name.startsWith('fallen')) return paintFallen;
  if (name.startsWith('grain')) return paintGrain;
  if (name.startsWith('patch')) {
    const kind = name === 'patchPath' ? 'path' : name === 'patchDamp' ? 'damp' : 'clover';
    return (c, w, h, r) => paintPatch(c, kind, w, h, r);
  }
  const by: Record<string, Painter> = {
    trunk: paintTrunk,
    branch: paintBranch,
    twig: paintTwig,
    mush: paintMush,
    pot: paintPot,
    moss: paintMoss,
    daisyDot: (c, w, h) => paintDaisyDot(c, w, h),
  };
  return by[name] ?? null;
}

/** Makes a canvas of this size; null where there is no document (a test). */
export function makeCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** The sheet as a canvas. */
export function paintLookSheet(): HTMLCanvasElement | null {
  const sheet = makeCanvas(LOOK_SIZE, LOOK_SIZE);
  const out = sheet?.getContext('2d');
  if (!sheet || !out) return null;
  const r = dice(SEED);
  for (const s of SPRITES) {
    const paint = painterFor(s.name);
    const box = LOOK_BOXES[s.name];
    const tile = makeCanvas(s.w, s.h);
    const ctx = tile?.getContext('2d');
    if (!paint || !box || !tile || !ctx) continue;
    paint(ctx, s.w, s.h, r);
    out.drawImage(tile, box[0], box[1]);
  }
  return sheet;
}

/** The sheet as a texture, mipmapped: colours go straight through, as every painted thing on the stage does. */
export function bakeLookTexture(): CanvasTexture | null {
  const sheet = paintLookSheet();
  if (!sheet) return null;
  const t = new CanvasTexture(sheet);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
