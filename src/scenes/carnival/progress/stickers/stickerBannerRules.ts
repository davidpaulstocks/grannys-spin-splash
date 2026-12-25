/**
 * The award ribbon's numbers, where it stands and where its parts sit (pure, no Phaser:
 * `tests/unit/stickerBanner.test.ts`). The ribbon itself is baked by `stickerBanner.ts`.
 */

import { heartsRect, pauseRect, type HudView } from '../../hud/hudLayout';

/** Every number of the ribbon, logical px. */
export const BANNER = {
  /** The ribbon's width at most and its band's height, upright and sideways. */
  w: { portrait: 330, landscape: 340 },
  h: { portrait: 72, landscape: 58 },
  /** The rosette (the sticker's picture) stands this many times the band's height. */
  rosetteShare: 1.55,
  /** The word's sticker unit, against the band's height (its plate then nearly fills the band). */
  wordUnitShare: 2,
  /** Air kept between the ribbon and the pause button and the hearts (upright). */
  airPx: 10,
  /** It slides down from this far above its spot. */
  dropPx: 120,
  /** Over the HUD (hearts 71, the lent silhouette 86) and the creatures: it is an award, not a thing in play. */
  depth: 88,
  /** The tails' length, a share of the band's height. */
  tailShare: 0.55,
} as const;

/** Where the ribbon stands and how big: its middle and its band's width and height. */
export interface BannerSpot {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/**
 * Upright: in the top row between the pause button and the hearts (the row the Line-Up badge used to
 * share). Sideways: across the top strip's middle at the hearts' height (over the level meter for the
 * second it shows: the meter is under it, not lost).
 */
export function bannerSpot(v: HudView, slots = 3): BannerSpot {
  const k = v.portrait ? 'portrait' : 'landscape';
  const h = BANNER.h[k];
  const hearts = heartsRect(v, slots);
  const y = hearts.y + hearts.h / 2;
  if (!v.portrait) return { x: (v.left + v.right) / 2, y, w: BANNER.w[k], h };
  const p = pauseRect(v);
  const tail = h * BANNER.tailShare;
  const left = p.x + p.w + BANNER.airPx + tail;
  const right = hearts.x - BANNER.airPx - tail;
  return { x: (left + right) / 2, y, w: Math.min(BANNER.w[k], right - left), h };
}

/**
 * The band's width for its content: a rosette alone, a word alone (`wordPx` wide), or both, never wider
 * than the spot allows (upright; sideways it is always the spot's width, over the level meter). Rounded
 * to 10 px so few ribbons are baked.
 */
export function bannerWidth(
  s: BannerSpot,
  hasPicture: boolean,
  wordPx: number,
  portrait = true,
): number {
  const ros = s.h * BANNER.rosetteShare;
  const need = !wordPx ? ros * 1.9 : (hasPicture ? ros * 0.97 : 24) + wordPx + 30;
  // Sideways it lies over the level meter: always long enough to cover it whole.
  return portrait ? Math.min(s.w, Math.ceil(need / 10) * 10) : s.w;
}

/** Where the rosette and the word sit on a ribbon at (x, y) of band `w` by `h`: with a word or without. */
export function bannerParts(
  s: BannerSpot,
  hasPicture: boolean,
  hasWord: boolean,
): { picX: number; wordX: number; wordMaxW: number } {
  const ros = s.h * BANNER.rosetteShare;
  if (!hasWord) return { picX: s.x, wordX: s.x, wordMaxW: 0 };
  if (!hasPicture) return { picX: s.x, wordX: s.x, wordMaxW: s.w - 24 };
  const picX = s.x - s.w / 2 + ros * 0.42;
  const wordLeft = picX + ros * 0.55;
  const wordRight = s.x + s.w / 2 - 12;
  return { picX, wordX: (wordLeft + wordRight) / 2, wordMaxW: wordRight - wordLeft };
}
