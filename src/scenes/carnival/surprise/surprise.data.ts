/**
 * Surprises (the owner: "the rainbow and some kind of visual countdowns to something. And test a wacky
 * creature conga in the garden? For fun / surprise and a big explosion feel good when you blast it"):
 * now and then, in open play, a conga line of one creature dances across the field (pop the crowned
 * leader for a big explosion), or a rainbow arcs over the top and giant friendly creatures drift down
 * with big coins. A wordless cue (an icon in a ring of lights) fills for the last few seconds before
 * each. Every number is here; each switch turns its part off entirely.
 */

/** The kill switches. */
export const CONGA_ON = true;
export const RAINBOW_ON = true;
/** The "something is coming" ring before each event. */
export const COUNTDOWN_ON = true;

/** When they come, on a clock of open play (it stands still while anything blocks them). */
export const SURPRISE_SCHEDULE = {
  /** The first conga, ms of open play after the scene starts. */
  congaFirstMs: 38_000,
  /** After a conga, the next one waits between these, ms of open play. */
  congaGapMinMs: 50_000,
  congaGapMaxMs: 70_000,
  /** The first rainbow, ms of open play. */
  rainbowFirstMs: 74_000,
  rainbowGapMinMs: 75_000,
  rainbowGapMaxMs: 100_000,
  /** Two events never start closer together than this, ms of open play (they stay out of phase). */
  apartMs: 24_000,
  /** When due but no creature can be copied yet, asked again this often, ms. */
  retryMs: 400,
} as const;

/** The countdown cue: an icon in a ring of lights, top right under the HUD rows. */
export const CUE = {
  /** It shows this long before its event, ms (the ring fills over it). */
  ms: 4_500,
  /** Lights in the ring (light mode, fewer). */
  beads: [16, 10] as readonly [number, number],
  /** The ring's radius, px. */
  radiusPx: 34,
  /**
   * Its place, its centre in from the right edge and down from the top, px. Sideways it sits in the
   * top row just left of the hearts (the launcher's bubble and the shop bar fill the corner below
   * them); upright, under the coin row at the right, a size up (an upright view is drawn smaller).
   */
  landscape: { fromRightPx: 290, fromTopPx: 48, scale: 1 },
  portrait: { fromRightPx: 86, fromTopPx: 392, scale: 1.4 },
  depth: 69,
} as const;

/** The conga line. */
export const CONGA = {
  /** Members in the line (the leader included), chosen between these. */
  sizeMin: 6,
  sizeMax: 8,
  /** A member's height, px (sideways / upright: an upright view is drawn smaller, so bigger here). */
  heightPx: [108, 124] as readonly [number, number],
  /** The gap between members along the line, share of their height. */
  spacingShare: 0.82,
  /** The whole line crosses the screen in this long, ms. */
  crossMs: 11_500,
  /** The line's middle height, as shares of the play area's height (chosen between). */
  rowShareMin: 0.52,
  rowShareMax: 0.7,
  /** Its snake: how far up and down it waves, px, and the wave's length, px. */
  waveAmpPx: 44,
  waveLenPx: 560,
  /** Each member hops this high on every beat, px, and sways this far, radians. */
  hopPx: 13,
  swayRad: 0.16,
  /** The hit circle, share of a member's height (generous: they move). */
  hitShare: 0.62,
  /** Depth: in front of the creatures (10), behind the golden one (12.5). */
  depth: 11.6,
  /** The line cheers this high when one of them is popped, px. */
  cheerPx: 34,
  /** Popping the leader pops the rest, one by one this far apart, ms. */
  chainGapMs: 85,
  /** At most this many pops the leader's explosion pays (the leader included). */
  maxChainPops: 8,
  /** Each pop of the leader's explosion pays this much of a normal pop. */
  leaderPayScale: 1.5,
  /** The beat stinger plays this many times while the line is on screen. */
  stingerRepeats: 3,
  /** The stinger's level (kept low, under the band). */
  musicGain: 0.32,
} as const;

/** The rainbow rain. */
export const RAINBOW = {
  /** How long the rain lasts, ms. */
  ms: 8_000,
  /** The first giant comes this soon, the next ones this far apart, ms ... */
  firstSpawnMs: 300,
  spawnEveryMs: 1_900,
  /** ... and none after this (each needs time to fall), ms. */
  spawnUntilMs: 6_000,
  /** At most this many giants an event. */
  max: 8,
  /** A giant is drawn this much bigger than the creature it copies ... */
  sizeMul: 1.6,
  /** ... and never smaller than this, px (sideways / upright). */
  minHeightPx: [140, 164] as readonly [number, number],
  /** It appears this far down the play area (share of its height, under the HUD's rows; sideways / upright) ... */
  startShare: [0.24, 0.4] as readonly [number, number],
  /** ... and drifts down this fast, px a second, swaying this far, px, over this long, ms. */
  fallPxPerS: 62,
  swayPx: 38,
  swayMs: 2_800,
  /** Its hit circle, share of its height (easy). */
  hitShare: 0.6,
  /** Each giant pays this many plain pops (no chain multiple: see `rainbowAdvantage`). */
  payPops: 2,
  /** The arc's fade in and out, ms, and how see-through it is. */
  arcInMs: 900,
  arcOutMs: 1_300,
  arcAlpha: 0.62,
  /** The rainbow at the screen's edges (soft, and not added on in light mode). */
  edgeAlpha: 0.42,
  depth: 11.5,
  arcDepth: 3,
} as const;

/**
 * The model the rainbow's pay is held to (`surpriseRules.rainbowAdvantage`): a player hitting things at
 * the normal rate, every giant taking one of those hits in place of a creature. Assumptions, not
 * measurements.
 */
export const RAINBOW_MODEL = {
  /** The most the rain may pay against normal chain play over the same time. */
  maxAdvantage: 1.2,
} as const;

/** Prop ids (negative, far from the targets' own and the golden creature's -8777). */
export const CONGA_ID_BASE = -71_000;
export const GIANT_ID_BASE = -72_000;
