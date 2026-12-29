/** Every number of the aim read (docs/GARDEN_AIMREAD_2026-12-29.md): the aim point in the air, a drop-line to its shadow on the lawn. */

/** The kill switch: false and the lawn mark is the star again, as before. `?aimread=0` does the same in a test build. */
export const AIMREAD_ON = true;
export const AIMREAD_PARAM = 'aimread';

export const AIMREAD = {
  keys: { ring: 'ar_ring', dot: 'ar_dot' },
  /** The air ring's half width at the play line (never under the splash), and its baked size, line widths. */
  minPx: 44,
  bakePx: 40,
  ringPx: 6,
  inkPx: 3,
  /** The lawn mark as a shadow: its size and look, a share of what it was. */
  shadowScale: 0.55,
  shadowAlpha: 0.7,
  /** The drop-line: a gap shorter than this is no line, dot spacing, the most dots, dot half width. */
  minGapPx: 36,
  dotGapPx: 15,
  dotMax: 22,
  dotPx: 4.5,
  dotAlpha: 0.85,
  /** The ring's breath (share) and cycle ms, and the beat when ready. */
  breath: 0.05,
  breathMs: 800,
  fadeInMs: 80,
  fadeOutMs: 150,
  alpha: 0.95,
  /** Above the cue's mark and the creatures, under the bomb. */
  depth: 9.6,
} as const;
