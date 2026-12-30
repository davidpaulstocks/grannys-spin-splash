/** Every number of the world-change cover (docs/WORLD_FLASH_2026-12-30.md): the painted 2D backdrop never shows on its way to a world that has a 3D stage. */

/** The kill switch: false, or `?worldflash=0` in a test link, and the old behaviour (the painted backdrop, then the stage fading in) is back. */
export const WORLDFLASH_ON = true;

export const WORLDFLASH = {
  /** The cover stays at least this long, ms (a name card that flickers is worse than none). */
  minMs: 350,
  /** ...and never longer than this, ms: then whatever is ready is revealed. */
  capMs: 1500,
  /** How long it takes to fade away once the stage is drawn, ms. */
  fadeMs: 320,
  /** The stage counts as shown at this share of its own fade. */
  shownShare: 0.98,
  zIndex: 6,
  /** Paper (Cloud) and the heading ink (Ink), from the palette. */
  paper: '#F5F2E8',
  ink: '#1F2138',
  pink: '#FF6BA8',
} as const;
