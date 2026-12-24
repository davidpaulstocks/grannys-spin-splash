/**
 * The stickers' pictures, baked once (no download; a painted sticker kit can replace them later, see
 * `stickerScale`), in the bold sticker style (`ui/sticker/stickerStyle.ts`): each picture is a tilted,
 * die-cut badge (an arch, a scalloped burst, a round disc or a slab with one heavy corner) with a
 * glossy saturated face, a thick cream border with a navy edge and a solid extruded slab down and to
 * the left, and the kind's glossy icon (`stickerIcons.ts`). The shout sits on a word plate cut the same
 * way (`bakePlate`). Shown at any size by scaling. docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import {
  archOutline,
  burstOutline,
  circleOutline,
  shift,
  slabOutline,
  type Outline,
} from '../../../../ui/sticker/stickerShapes';
import {
  slabSticker,
  sparkle,
  STICKER_BERRY,
  STICKER_HOT,
  type SlabLook,
} from '../../../../ui/sticker/stickerStyle';
import { STICKER_ICONS } from './stickerIcons';
import type { StickerArt } from './stickers.data';

/** The sticker's radius as baked, logical px, border included (the slab and sparkles reach further). */
export const STICKER_R = 66;
const HALF = STICKER_R + 22;
const F = 50;

export const stickerKey = (art: StickerArt): string => `sticker-${art}`;

const arch: Outline = (k) => shift(archOutline(F, 36, 16)(k), 0, 8);
const heavy: Outline = slabOutline(F * 2, F * 2, [30, 30, 8, 30]);
const burst: Outline = burstOutline(F - 6, 12, 7);
const disc: Outline = circleOutline(F);

/** Each picture's badge: its shape and its face. */
const BADGE: Record<Exclude<StickerArt, 'word'>, { o: Outline; look: SlabLook }> = {
  stone: { o: arch, look: { face: COLOUR.mintGreen, rays: 16 } },
  star: { o: burst, look: { face: STICKER_HOT } },
  splash: { o: disc, look: { face: COLOUR.sunnyGold, rays: 16 } },
  chain: { o: heavy, look: { face: STICKER_BERRY } },
  broken: { o: burst, look: { face: COLOUR.waterBlue } },
  heart: { o: disc, look: { face: COLOUR.mintGreen, rays: 16 } },
  medal: { o: burst, look: { face: STICKER_BERRY } },
  trophy: { o: arch, look: { face: COLOUR.waterBlue, rays: 16 } },
  flag: { o: heavy, look: { face: COLOUR.sunnyGold } },
  crown: { o: burst, look: { face: STICKER_HOT } },
  coins: { o: disc, look: { face: STICKER_BERRY, rays: 16 } },
  shout: { o: burst, look: { face: COLOUR.sunnyGold, rays: 18 } },
};

/** Bakes the sticker picture for `art` (idempotent) and returns its key (a typographic sticker has none: its plate is the sticker). */
export function bakeSticker(scene: Phaser.Scene, art: StickerArt): string {
  const key = stickerKey(art);
  if (art === 'word') return key;
  const b = BADGE[art];
  bakeGraphics(scene, key, HALF, (g) => {
    slabSticker(g, b.o, b.look);
    STICKER_ICONS[art](g);
  });
  return key;
}

/** The plate colours a typographic sticker cycles through (the picture stickers' plates follow `plateColour`). */
const WORD_PLATES = [STICKER_HOT, STICKER_BERRY, COLOUR.heatOrange, COLOUR.waterBlue] as const;

/** The word plate's colour for a sticker: hot pink, or berry under a pink badge; a typographic one by `seed`. */
export function plateColour(art: StickerArt, seed: number): number {
  if (art === 'word') return WORD_PLATES[Math.abs(seed) % WORD_PLATES.length] ?? STICKER_HOT;
  return BADGE[art].look.face === STICKER_HOT ? STICKER_BERRY : STICKER_HOT;
}

/**
 * Bakes a word plate `w` by `h` sticker units (idempotent; one per size and colour, made when the
 * stage is built, never in a busy frame) and returns its key. `big` adds sun rays and sparkles (a
 * typographic sticker, where the plate is the whole sticker).
 */
export function bakePlate(
  scene: Phaser.Scene,
  w: number,
  h: number,
  colour: number,
  big: boolean,
): string {
  const W = Math.round(w);
  const H = Math.round(h);
  const key = `sticker-plate-${colour.toString(16)}-${W}x${H}${big ? 'b' : ''}`;
  const r = H * 0.42;
  bakeGraphicsRect(scene, key, W / 2 + 26, H / 2 + 26, (g) => {
    slabSticker(g, slabOutline(W, H, [r, r, H * 0.1, r]), {
      face: colour,
      border: big ? 9 : 7,
      depth: big ? 12 : 9,
    });
    if (big) {
      sparkle(g, -W / 2 + 4, -H / 2 + 2, 10);
      sparkle(g, W / 2 - 2, H / 2 - 4, 8);
    }
  });
  return key;
}

/**
 * The scale that shows sticker picture `key` `heightPx` tall. The one line to change when painted
 * stickers arrive: a baked sticker (or plate, in sticker units) is drawn at the render scale, a
 * painted one is its own size.
 */
export function stickerScale(scene: Phaser.Scene, key: string, heightPx: number): number {
  if (key.startsWith('sticker-')) return (BAKED_SCALE * heightPx) / (STICKER_R * 2);
  const f = scene.textures.getFrame(key);
  return heightPx / Math.max(1, f.height);
}
