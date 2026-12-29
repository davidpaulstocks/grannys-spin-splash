/** Every number of the pull power meter (docs/GARDEN_POWERMETER_2026-12-29.md): a chunky gauge that fills as the sling is pulled back. */

/** The kill switch: false and no meter is drawn (the landing mark and the arc stay). `?powermeter=0` does the same in a test build. */
export const POWERMETER_ON = true;
export const POWERMETER_PARAM = 'powermeter';

export const METER = {
  keys: {
    frame: 'pm_frame',
    fill: 'pm_fill',
    foot: 'pm_foot',
    tick: 'pm_tick',
    pip: 'pm_pip',
    sweet: 'pm_sweet',
    arrow: 'pm_arrow',
    knob: 'pm_knob',
    halo: 'pm_halo',
    flash: 'pm_flash',
  },
  /** The bar's width and its height (tall phone, wide screen), logical px. */
  widthPx: 68,
  heightPx: { tall: 330, wide: 250 },
  /** The wall of the capsule: Ink outline, Cloud rim, and the dark well inside. */
  inkPx: 6,
  rimPx: 6,
  /** The capsule's corner radius and the liquid's foot height, px. */
  cornerPx: 22,
  footPx: 14,
  /** How far from the launcher's muzzle (across) the bar stands, and the gap above the muzzle, px. */
  beside: 190,
  liftPx: 30,
  /** The safe margin from the screen's edge, px (the screen's side margins, 32). */
  edgePx: 32,
  /** A press this far right of the screen's middle puts the bar on the left; nearer, it stays on the right, px. */
  sideDeadPx: 40,
  /** Where the meter's picture stands in depth: over the preview's beads, under nothing else on the stage. */
  depth: 72,
  /** The three rows are told apart by 1, 2 and 3 pips; a tick is this much wider than the bar, px, and the least gap between two ticks (a share of the bar). */
  tickOverPx: 12,
  minGap: 0.14,
  pipPx: 8,
  pipGapPx: 4,
  /** The sweet-spot band: half its height as a share of the bar, and the share a creature must be within for it to light. */
  sweetHalf: 0.065,
  /** Showing, snapping down on release and the full-charge beat, ms. */
  fadeInMs: 80,
  fadeOutMs: 160,
  snapMs: 110,
  readyBeatMs: 340,
  readyBeat: 0.12,
  flashMs: 300,
  /** Opacity of the whole meter. */
  alpha: 1,
  haloAlpha: 0.75,
} as const;
