/** Every number of the aim's look: the landing reticle, the beads of the arc and the pull gauge (logical px unless said). */

import { COLOUR } from '../../../../utils/colour';

export const AIM_LOOK = {
  /** Ring pictures are baked at radii from this, each this much bigger than the last. */
  bucketMin: 8,
  bucketRatio: 1.12,
  /** The landing reticle's radius at a light pull and at a full one. */
  coreMaxPx: 30,
  coreMinPx: 15,
  /** Its ticks: how long, and how far they reach in from the ring. */
  tickPx: 6,
  /** Lines: the white line and its dark outline, px wide (the same on every aim picture). */
  lineWhite: 2,
  lineInk: 4.4,
  /** The centre dot's radius. */
  dotPx: 3,
  /** The soft glow under the reticle: its baked radius, and its size as a share of the reticle. */
  glowPx: 32,
  glowShare: 1.9,
  glowAlpha: 0.5,
  /** The splash zone's dashes (a thin dashed circle at the splash's true radius). */
  zoneDashes: 28,
  zoneAlpha: 0.7,
  /** The breath: amplitude, and a ready pull's; how fast. */
  pulse: 0.035,
  pulseReady: 0.08,
  pulseHz: 1.6,
  /** Colours of the ramp, and the share of the pull at which it reaches the launcher's own colour. */
  cloud: COLOUR.cloud,
  gold: COLOUR.sunnyGold,
  rampTintAt: 0.6,
  /** Beads of the arc: the biggest (by the launcher) and the smallest (by the target), the baked sizes, the march. */
  beadMaxPx: 4.4,
  beadMinPx: 2.4,
  beadSizes: [2.2, 2.8, 3.4, 4, 4.6],
  beadInk: 1.3,
  marchPxS: 42,
  /** Beads stop this far short of the reticle's ring. */
  beadClearPx: 5,
  /** The pull gauge: ticks along the pull from this share of the full pull, how many, their size; the end arc's dashes and span (rad). */
  gaugeStart: 0.2,
  gaugeTicks: 8,
  gaugeTickLong: 12,
  gaugeTickThick: 3,
  gaugeArcDashes: 7,
  gaugeArcSpan: 0.9,
  gaugeFadeIn: 0.18,
  gaugeUnlitAlpha: 0.32,
} as const;
