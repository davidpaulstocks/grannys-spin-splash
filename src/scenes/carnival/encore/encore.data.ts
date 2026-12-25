/**
 * THE ENCORE (owner, 2026-12-25, after the helpers beside the launcher fell flat: "the player must remain
 * the hero"). The player's own pops fill a gold ring round each line-up face in the band strip, one face
 * after another; the instant all are full, the line-up bursts out of the strip, big and facing the camera,
 * at the bottom of the screen, plays, and fans notes across the field that pop what they touch. It fires
 * by itself (no tap: "players are never going to remember to touch the strip"), never over a pick, a
 * level-up or the boss's wind-up (it waits for them, at most `holdMaxMs`), and never twice in `gapMs`.
 * Every number lives here. `ENCORE_ON = false` takes the meter and the Encore away (the perks stay).
 */

export const ENCORE_ON = true;

/** The charge: pops of the player's own (chains included) to fill the meter, and the spacing of Encores. */
export const CHARGE = {
  pops: 25,
  /** Never two Encores closer than this, ms. */
  gapMs: 12_000,
  /** A full meter waits for a pick, a level-up or the boss's wind-up to end, but never longer than this, ms. */
  holdMaxMs: 4_000,
  /** A level-up's show holds the Encore this long after the level rises, ms. */
  levelUpMs: 2_400,
} as const;

/** The meter round each line-up face in the strip: segments of gold, the ring's gap outside the face. */
export const METER = {
  segments: 12,
  /** The ring's radius over the face's half size, and its thickness, as baked px (shown by the strip's scale). */
  radiusShare: 1.16,
  thick: 9,
  depth: 42,
  /** A face's ring swells this much as it fills its last segment, for `swellMs`. */
  swell: 1.25,
  swellMs: 260,
} as const;

/** The show, ms from the moment it fires (about 2.5 s in all). */
export const SHOW = {
  /** Each face flies out of the strip over `outMs`, `staggerMs` after the one before. */
  outMs: 320,
  staggerMs: 110,
  /** Each musician lets rip `playAtMs` after it starts flying, `playStaggerMs` after the one before. */
  playAtMs: 380,
  playStaggerMs: 170,
  /** Its notes leave `shotGapMs` apart and fly `flightMs`, rising `arcPx` over the straight line. */
  shotGapMs: 70,
  flightMs: 620,
  arcPx: 150,
  /** The faces fly home from `backAtMs` over `backMs`. */
  backAtMs: 2_080,
  backMs: 380,
  endMs: 2_500,
  /** A face's size on show, logical px (upright, sideways), and the disc behind it as a share of that. */
  face: { portrait: 176, landscape: 150 },
  discShare: 1.12,
  /** The side faces' feet stand this far above the view's bottom (a share of the face), the middle one raised over the launcher, px. */
  sideLift: 0.58,
  middleRaise: { portrait: 250, landscape: 190 },
  /** The faces' spacing (upright, sideways), px. */
  spacing: { portrait: 236, landscape: 330 },
  depth: 46,
} as const;

/** The notes: how many each musician throws, the cap on pops an Encore may make, and the boss's chip. */
export const NOTES = {
  perMusician: 5,
  /** One musician alone throws more, so a band of one still feels big. */
  perMusicianSolo: 7,
  lightPerMusician: 3,
  maxPops: 12,
  /** A note pops any creature it passes within this share of the creature's hit radius (plus `touchPx`). */
  touchPx: 26,
  /** A note's size, logical px. */
  px: 58,
  /** The boss takes this share of his full health once an Encore, and never goes below `bossFloor` of it. */
  bossChip: 0.08,
  bossFloor: 0.1,
  /** Each note's pop: impact size against a bomb's. */
  impact: 0.8,
  /** A note's instrument note, loudness. */
  gain: 0.32,
} as const;

/** The perk cues: each family's cue at most once in this long, ms. */
export const CUE_GAP_MS: Readonly<Record<string, number>> = {
  percussion: 1_200,
  brass: 600,
  strings: 600,
  woodwind: 0,
  keys: 2_600,
};
