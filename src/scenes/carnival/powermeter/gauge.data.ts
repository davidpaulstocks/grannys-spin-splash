/** Every number of the classic power gauge (replaces the tall tube): a chunky segmented bar that fills green, yellow, orange, red with a bold bolt at its end that swells as it fills. */

/** The kill switch: false and the old tall meter is drawn. `?gauge=0` does the same in a test build. */
export const CLASSIC_GAUGE_ON = true;
export const GAUGE_PARAM = 'gauge';

export const GAUGE = {
  keys: {
    track: 'pg_track',
    fill: 'pg_fill',
    bolt: 'pg_bolt',
    zap: 'pg_zap',
    glow: 'pg_glow',
    spark: 'pg_spark',
  },
  /** Segments in the bar, and the colour stops along it (green, yellow, orange, red). */
  segments: 8,
  stops: [0x5bd16f, 0xffd93d, 0xff8a3d, 0xff3b30],
  /** The bar's length and thickness (the strokes read at phone size), the gap between segments, logical px. */
  lengthPx: 250,
  thicknessPx: 62,
  gapPx: 7,
  wallPx: 7,
  cornerPx: 20,
  /** The bolt's disc radius at rest, px, and how much it swells from empty to full (share). */
  boltPx: 28,
  boltSwell: 0.22,
  /** A level at or past this share counts as MAX even before the sling reports ready. */
  maxAt: 0.985,
  /** Past this share the bolt starts to shake, and the most it shakes (px). */
  shakeFrom: 0.6,
  shakePx: 3.2,
  /** How far from the screen's middle the bar's middle stands, how far above the muzzle (px), and the safe edge margin. */
  beside: { tall: 230, wide: 310 },
  /** Upright: this far above the muzzle; sideways: this far above the screen's bottom (clear of the aim field). */
  liftPx: 120,
  wideFromBottomPx: 100,
  edgePx: 32,
  /** MAX: the beat of the scale, the flash and the spark burst. */
  maxBeatMs: 300,
  maxBeat: 0.1,
  flashMs: 320,
  burstMs: 420,
  burstSparks: 8,
  burstReachPx: 74,
  sparkPx: 7,
  depth: 72,
  haloAlpha: 0.7,
} as const;
