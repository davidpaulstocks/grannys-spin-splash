/**
 * THE ENCORE MADE CLEAR (owner on his phone, 2026-12-26: "Sometimes the animals that you've unlocked come
 * onto the screen, all surrounded in these circles, and I've got no idea what that's intending to
 * indicate. It feels random."). Wordless: the strip is seen to fill (a spark on every segment that lights,
 * a hop and a ring in the friend's colour when its ring closes), it is seen to be READY for a moment before
 * it fires (the strip pulses gold inside a ring, the faces bounce, a rising roll), and when it fires each
 * friend's own picture pops out of the strip in its own colour, dashes to the creatures it pops with a
 * trail, bonks each with a star, and bounces home, its perk's badge bursting at the strip. No sunburst
 * discs, nothing sitting on the screen. `ENCORE_CLEAR_ON = false` brings back the old show (`EncoreShow`).
 */

export const ENCORE_CLEAR_ON = true;

/** The READY beat: a full meter waits this long, showing it, before it fires, ms. */
export const READY_MS = 1_300;

export const READY = {
  /** The ring round the strip: its gap outside the faces, px, and its pulse period, ms. */
  padPx: 22,
  pulseMs: 380,
  /** Each face hops every `hopMs` (staggered by `hopStaggerMs`), this big. */
  hopMs: 420,
  hopStaggerMs: 120,
  hopScale: 1.32,
  /** The rising roll: notes `noteGapMs` apart through the beat. */
  noteGapMs: 260,
  gain: 0.24,
  depth: 43,
} as const;

/** The charge made visible: the spark on a lit segment and the closing of a face's ring. */
export const FILL = {
  sparkPx: 30,
  sparkMs: 320,
  /** A face whose ring closes hops this big. */
  fullHop: 1.45,
  chimeGain: 0.26,
} as const;

/** One friend's turn on show, ms (the whole show stays under `maxMs`). */
export const FRIEND = {
  /** The picture's size on show, logical px (upright, sideways). */
  px: { portrait: 128, landscape: 120 },
  /** It perches this far up from its face before its first dash, px. */
  perchUp: { portrait: 150, landscape: 230 },
  perchIn: 60,
  outMs: 240,
  dashMs: 200,
  bonkMs: 90,
  backMs: 280,
  /** Each friend starts this long after the one before. */
  staggerMs: 170,
  /** Creatures each friend pops at most (the show's own cap is `NOTES.maxPops`). */
  maxEach: 2,
  /** The glow behind the picture, as a share of its size. */
  glowShare: 1.35,
  /** A trail dot every this many ms while it dashes. */
  trailMs: 34,
  /** The bonk star's size, px. */
  starPx: 70,
  /** The perk badge burst at the strip, px. */
  badgePx: 64,
  maxMs: 2_500,
  depth: 46,
} as const;
