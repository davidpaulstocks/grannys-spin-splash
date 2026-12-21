/**
 * Numbers used only by lane 0's working stubs (one per module folder). LEAD ONLY. A lane that
 * replaces its stub stops importing these; once every stub is gone this file is deleted.
 */

/** The stub cast (every seat is drawn, a hidden one very faint, so the layout can be seen): a seat's radius as a share of its cell's shorter side, and its largest radius, px. */
export const STUB_SEAT = {
  fill: 0.32,
  maxR: 64,
  dashes: 16,
  outlinePx: 4,
  fadedAlpha: 0.85,
  hiddenAlpha: 0.14,
} as const;
/** The stub wash: a landing's dot, how see-through, and how many dots are kept before the oldest is reused. */
export const STUB_WASH = { dotR: 32, alpha: 0.22, pool: 180 } as const;
/** The stub cage: a padlock's radius and the gap between padlocks, px; the open cage's alpha; the outline's inset and corner, px; the bandleader's height as a share of the cage's. */
export const STUB_CAGE = {
  padlockR: 12,
  padlockGap: 34,
  openAlpha: 0.35,
  outlinePx: 6,
  inset: 4,
  cornerPx: 12,
  faceShare: 0.8,
} as const;
/** The stub guide's glow ring: px outside the musician, line width, alpha. */
export const STUB_GLOW = { pad: 12, linePx: 6, alpha: 0.75 } as const;
/** A fade-in or fade-out used by stubs, ms. */
export const STUB_FADE_MS = 400;
