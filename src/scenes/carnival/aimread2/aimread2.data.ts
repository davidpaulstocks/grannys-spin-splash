/** Every number of the joined aim marker (docs/GARDEN_AIMREAD2_2026-12-29.md): lawn ring, height column, top ring, bomb arc, creature highlight. */

/** The kill switch: false and the old air ring, drop-line and lawn mark are back. `?aimread2=0` does the same in a test build. */
export const AIMREAD2_ON = true;
export const AIMREAD2_PARAM = 'aimread2';

export const AIM2 = {
  keys: {
    top: 'a2_top',
    lawn: 'a2_lawn',
    column: 'a2_column',
    dot: 'a2_dot',
    strong: 'a2_strong',
    faint: 'a2_faint',
  },
  /** The top ring's half width at the play line (never under the splash share), baked half width and line widths. */
  topMinPx: 66,
  splashShare: 0.62,
  topBakePx: 60,
  topLinePx: 11,
  topInkPx: 4.5,
  /** The lawn ring is this much wider than the top ring and this flat (height over width). */
  lawnRatio: 1.3,
  lawnFlat: 0.4,
  lawnBakePx: 100,
  lawnLinePx: 11,
  /** The column: its width as a share of the top ring's width, the baked gradient's size, its brightest and faintest opacity (foot, top). */
  columnWidthShare: 1.0,
  columnBake: { w: 64, h: 256 },
  columnFoot: 0.95,
  columnTop: 0.5,
  /** Height (px, lawn foot over the aim point) over which the column and the top ring appear. */
  columnFrom: 16,
  columnFull: 110,
  topFrom: 10,
  topFull: 56,
  /** The pulse: a share of size or opacity, and the cycle ms. */
  breath: 0.05,
  breathMs: 820,
  columnPulse: 0.14,
  /** Fade in and out, ms, and the markers' opacity. */
  fadeInMs: 80,
  fadeOutMs: 150,
  alpha: 0.97,
  /** The arc's dots: spacing, the march (px a second), the most, the bake radius, biggest and smallest drawn radius, how far from the launcher they start, how clear of the top ring they stop. */
  dotGapPx: 31,
  dotGapLow: 42,
  marchPxS: 36,
  dotMax: 36,
  dotBake: 14,
  dotMaxR: 11.5,
  dotMinR: 6,
  dotStartPx: 70,
  dotEndGapPx: 12,
  dotAlpha: 0.95,
  /** Creature highlight: the aimed ones (strong) and a few near it (faint). */
  strongPad: 1.35,
  strongBake: 70,
  strongPulse: 0.06,
  strongMax: 2,
  faintMax: 2,
  faintReachPx: 300,
  faintAlpha: 0.4,
  faintPad: 1.15,
  /** Above the cue's marks and the creatures, under the bomb and the brackets. */
  depth: 9.6,
  highlightDepth: 9.7,
} as const;
