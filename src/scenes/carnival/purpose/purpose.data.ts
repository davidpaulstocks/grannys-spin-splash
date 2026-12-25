/**
 * Every number of FREE THE BAND (package fp-purpose, the owner, 2026-12-25: "Beautifully simple,
 * single-minded and unique and compelling and communicable to the player"). The villain has caged the
 * place's musician behind three padlocks; Granny splashes her way to him to free it; the freed join the
 * band. `PURPOSE_ON = false` puts back the cold open's small carried cage, and drops the pips, the
 * villain's peek and the band strip.
 */

import type { OpenKind } from '../coldopen/coldOpen.data';

export const PURPOSE_ON = true;

/**
 * The close-up after his fling: the cage flies to the middle and grows (over the fling's own length),
 * the musician pleads while three padlocks clank on (`pleadMs`), then the cage shrinks into its corner
 * (`shrinkMs`). A world met again this session skips it (0, 0: the old straight fling).
 */
export const CLOSE_UP: Readonly<Record<OpenKind, { pleadMs: number; shrinkMs: number }>> = {
  full: { pleadMs: 1150, shrinkMs: 480 },
  short: { pleadMs: 800, shrinkMs: 420 },
  repeat: { pleadMs: 0, shrinkMs: 0 },
};

/** Where the padlocks clank on, as shares of the plead (one, two, three). */
export const LOCK_AT = [0.14, 0.38, 0.62] as const;
/** A padlock's drop onto the cage, ms, and the height it falls from (shares of the cage's height). */
export const LOCK_DROP = { ms: 170, fromShare: 0.55 } as const;

/** The close-up cage: centre (shares of the view), its largest height, and caps against the view and the field. */
export const BIG = {
  x: 0.4,
  y: { portrait: 0.33, landscape: 0.4 },
  maxPx: 400,
  viewShare: { portrait: 0.56, landscape: 0.34 },
  fieldShare: 0.6,
  /** The arc of its flight up to the middle, px, and its overshoot as it lands there. */
  lift: 60,
  overshoot: 1.12,
} as const;

/** The singer inside: its height against the cage's, where its feet stand and where its eyes are (shares of the cage's height from its centre). */
export const SINGER = { share: 0.6, feetY: 0.36, eyeY: -0.12, eyeX: 0.09 } as const;

/** The pleading: a tremble (px at the big size, cycles a second), a tear every `tearMs` (fewer in light mode). */
export const PLEAD = {
  tremblePx: 4,
  trembleHz: 15,
  tearMs: 130,
  tearMsLight: 260,
  tearFallPx: 70,
  tearScale: 1.7,
} as const;

/**
 * The three padlock pips under the corner cage (the place's goal, always in sight): their size, gap and
 * air under the cage, upright and sideways; the next lock to break breathes; a broken one pops gold.
 */
export const PIPS = {
  sizePx: { portrait: 58, landscape: 50 },
  gapPx: 6,
  belowPx: 2,
  breathe: 0.08,
  breathePerS: 1.3,
  popMs: 420,
  popPeak: 1.9,
  /**
   * A padlock breaking (owner, 2026-12-25: "it's weird the cages gain padlocks... They should smash
   * away"): its pip jolts up to `smashPeak` over `smashMs`, then is gone, bursting into its painted pieces
   * and a spray of gold; its slot stays empty, so fewer locks are left as the place goes.
   */
  smashMs: 120,
  smashPeak: 1.7,
  smashShards: 9,
  /** How long its pieces fly, ms (stepped by the pips, so a hit-stop elsewhere never freezes them mid-air). */
  burstMs: 650,
  /** The pips sit on a soft dark plate so they read over a bright sky. */
  plateAlpha: 0.42,
} as const;

/** On the close-up cage, the padlocks as shares of its height: their size and where they hang (x offsets, y). */
export const LOCKS_ON_CAGE = { size: 0.31, xs: [-0.3, 0, 0.3] as const, y: 0.3 } as const;

/**
 * The villain who keeps the cage: he peeks over its shoulder once it lands (gloating) and again, upset,
 * each time a padlock breaks. Height against the cage's, offset (shares of the cage's height), times.
 */
export const PEEK = {
  heightShare: 0.66,
  dx: 0.66,
  dy: 0.04,
  riseMs: 240,
  gloatMs: 2600,
  upsetMs: 1300,
  sinkMs: 300,
  bobPx: 5,
  bobPerS: 3,
} as const;

/**
 * The band strip: the freed musicians in a row at the bottom-right corner, newest nearest the edge,
 * bobbing on the beat in turn. Face size, gap, margins, how many show (then "+N").
 */
export const BAND = {
  facePx: { portrait: 84, landscape: 64 },
  gapPx: 6,
  sidePx: 22,
  bottomPx: { portrait: 30, landscape: 22 },
  maxShown: { portrait: 4, landscape: 5 },
  bobPx: 5,
  beatMs: 520,
  /** A face that has just joined hops in over this long. */
  joinMs: 600,
} as const;

/** The first place only, once a session: the one banner, and the hand pointing at the cage. */
export const BANNER = {
  text: 'FREE YOUR FRIENDS!',
  ms: 2100,
  colour: '#FFC93C',
  handMs: 2400,
} as const;
