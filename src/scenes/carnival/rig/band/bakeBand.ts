/**
 * Bakes a band style's pictures once (strip, fork tie, tail, pouch, lip) as canvas textures at the
 * canvas's density, plus the shared highlight and twinkle. The last few styles are kept, so a
 * launcher won mid-world does not throw away the band still on screen this frame.
 */

import type Phaser from 'phaser';

import { textureIsLive } from '../../../../utils/bake';
import { bakeCanvas } from '../../projlook/bakeLook';
import { STRIP } from './band.data';
import type { BandStyle } from './band.types';
import { styleKey } from './bandStyle';
import { paintStrip } from './paintStrip';
import {
  CUP_HALF,
  GLINT_HALF,
  SPARKLE_HALF,
  TAIL_HALF,
  TIE_HALF,
  paintCup,
  paintGlint,
  paintLip,
  paintSparkle,
  paintTail,
  paintTie,
} from './paintTies';

/** The strip's picture reaches this far each way, logical px: its length, its rounded fork end and a glow. */
export const STRIP_HALF = {
  w: STRIP.length / 2 + STRIP.width / 2 + 2,
  h: STRIP.width / 2 + STRIP.pad,
} as const;
/** The strip's fork end (u = 0) lies this far in from the picture's left edge, logical px. */
export const STRIP_LEAD = STRIP_HALF.w - STRIP.length / 2;

export interface BandKeys {
  readonly strip: string;
  readonly tie: string;
  readonly tail: string;
  readonly cup: string;
  readonly lip: string;
}

export const SHARED_KEYS = { glint: 'band_glint', sparkle: 'band_sparkle' } as const;

/** Styles kept, newest last. */
const held: string[] = [];
const KEEP = 4;

function keysFor(name: string): BandKeys {
  return {
    strip: `band_strip_${name}`,
    tie: `band_tie_${name}`,
    tail: `band_tail_${name}`,
    cup: `band_cup_${name}`,
    lip: `band_lip_${name}`,
  };
}

/** The style's pictures, baked now if they are not live; drops the oldest style beyond the few kept. */
export function bakeBand(scene: Phaser.Scene, s: BandStyle): BandKeys {
  const name = styleKey(s);
  const k = keysFor(name);
  // The strip is painted centred on its length; its rounded fork end hangs into the lead.
  bakeCanvas(scene, k.strip, STRIP_HALF.w, STRIP_HALF.h, (ctx) => paintStrip(ctx, s));
  bakeCanvas(scene, k.tie, TIE_HALF.w, TIE_HALF.h + 4, (ctx) => paintTie(ctx, s));
  bakeCanvas(scene, k.tail, TAIL_HALF.w, TAIL_HALF.h, (ctx) => paintTail(ctx, s));
  bakeCanvas(scene, k.cup, CUP_HALF, CUP_HALF, (ctx) => paintCup(ctx, s));
  bakeCanvas(scene, k.lip, CUP_HALF, CUP_HALF, (ctx) => paintLip(ctx, s));
  bakeCanvas(scene, SHARED_KEYS.glint, GLINT_HALF.w, GLINT_HALF.h, (ctx) => paintGlint(ctx));
  bakeCanvas(scene, SHARED_KEYS.sparkle, SPARKLE_HALF, SPARKLE_HALF, (ctx) => paintSparkle(ctx));
  const at = held.indexOf(name);
  if (at >= 0) held.splice(at, 1);
  held.push(name);
  while (held.length > KEEP) {
    const old = held.shift();
    if (!old) break;
    for (const key of Object.values(keysFor(old)))
      if (scene.textures.exists(key)) scene.textures.remove(key);
  }
  return k;
}

/** True when every picture of `k` is live (a scene's clean-up may have dropped them). */
export function bandLive(scene: Phaser.Scene, k: BandKeys): boolean {
  return Object.values(k).every((key) => textureIsLive(scene, key));
}
