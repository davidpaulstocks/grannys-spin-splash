/** Every number of the theatre curtain that covers a change of world (docs/POLISH2_2026-12-30.md). */

export const CURTAIN = {
  /** The halves meet in this share of the flight into the card, and never faster or slower than this, ms. */
  closeShare: 0.78,
  closeMinMs: 260,
  closeMaxMs: 420,
  /** They part in this long, ms. */
  openMs: 520,
  /** Shut for at least this long after the scene has changed (a curtain that bounces is worse than none), ms. */
  minMs: 260,
  /** With the stage up, the gang's bodies are waited for no longer than this after the change, ms. */
  bodiesMs: 3000,
  /** Then it opens on whatever there is, ms. */
  capMs: 8000,
  /** The frames before it parts: this many in a row no longer than this, ms (or its parting would stutter). */
  calmFrames: 3,
  calmMs: 60,
  /** ...waited for no longer than this once all is ready, ms. */
  calmCapMs: 500,
  /** The stage counts as shown at this share. */
  shownShare: 0.98,
  /** The scene stands still under it: each frame its freeze is topped up to this, ms. */
  holdMs: 60,
  /** Over the game and its overlay, under the page's loading screen (10). */
  zIndex: 6,
  /** Sharpness of its drawing, at most. */
  density: 1.5,
  /** Each half is this share of the width (they overlap in the middle); the pelmet this share of the height. */
  half: 0.54,
  pelmet: 0.12,
  /** The plaque hangs this far down from behind the pelmet (a share of the height). */
  cord: 0.27,
} as const;

/** Velvet in Granny Pink, deep in the folds; trim in Sunny Gold; the name in Cloud on Ink. */
export const CURTAIN_LOOK = {
  velvet: '#D9487F',
  lit: '#FF8DBB',
  deep: '#7E1F4B',
  gold: '#FFC93C',
  goldDeep: '#C98A1B',
  goldLit: '#FFE9A3',
  ink: '#1F2138',
  cloud: '#F5F2E8',
} as const;
