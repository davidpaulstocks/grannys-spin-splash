/**
 * The shared "you got hit" layer (docs/GARDEN_HEARTLOSS_2026-12-29.md). Owner: "I've lost a couple of lives
 * and I didn't really know why. It wasn't obvious that I'd been attacked." and "every time you lose a heart
 * it should feel dramatic, high impact". Every heart loss goes through one path (`Jeopardy.hurt`), and this
 * layer adds what the player must see at that moment, whatever hit them. Every number is here.
 */

/** Kill switch for the layer's own extras (`?heartloss=0` where test links work). */
export const HEARTLOSS_ON = true;
export const HEARTLOSS_PARAM = 'heartloss';

/** What a hit comes from. `unknown` is a hit with no named source: it still gets a picture (a danger badge). */
export type HitSource = 'boss' | 'shooter' | 'dive' | 'rush' | 'unknown';
export type HitScale = 'small' | 'medium' | 'boss';

/** Every source a heart can be lost to, in the audit's order. */
export const HIT_SOURCES: readonly HitSource[] = ['boss', 'shooter', 'dive', 'rush', 'unknown'];

/** How big a hit from each source is felt. */
export const SCALE_OF: Readonly<Record<HitSource, HitScale>> = {
  boss: 'boss',
  shooter: 'small',
  dive: 'medium',
  rush: 'medium',
  unknown: 'medium',
};

/** What each scale multiplies: the blow's burst and flash, the picture that floats up, the red vignette. */
export const SHARE_OF: Readonly<Record<HitScale, number>> = { small: 0.85, medium: 0.95, boss: 1 };

/**
 * The least warning a thing that can hurt gives before it lands, seconds. Never shorter than what the
 * game already gave (`MIN_TELEGRAPH_S`, 0.75); a lunge or a fast shot is asked to give 0.8.
 */
export const LEAD_MIN_S = 0.8;

/** The picture of what hit her, and the "-1" beside it. */
export const ICON = {
  px: 150,
  lowPx: 120,
  riseMs: 1100,
  risePx: 230,
  depth: 79.5,
  ringAlpha: 0.9,
  /** The danger badge a hit with no picture of its own wears. */
  fallbackKey: 'carn_white',
  minusPx: 64,
} as const;

/** The red vignette over the whole picture: peak alpha (a smaller one on a slow phone) and how long. */
export const VIGNETTE = { alpha: 0.7, lowAlpha: 0.4, ms: 520, depth: 78 } as const;

/** The "-1" that rises from the lost heart in the HUD row. */
export const MINUS = { riseMs: 900, risePx: 70, depth: 90, px: 56 } as const;
