/** Which picture a device gets, from how it runs the first one (docs/GARDEN_FIRST30_2026-12-29.md, G). */

/** The kill switch (`?tier=0` in a test link): false leaves only the old one-step-at-a-time watch. */
export const TIERS_ON = true;

/** full: everything. reduced: the stage stays, with fewer pixels, no extra flats, blades, specks, leaves, beams, cut edges or lean, and creatures as stickers. flat: the painted Garden, no stage. */
export type Tier = 'full' | 'reduced' | 'flat';

export const TIER = {
  /**
   * The first closed window of the frame-rate watch is the probe: 2 s of grace and 3 s measured
   * (`LAYER.graceMs`, `LAYER.watchMs` in `r3d.data.ts`). At or over `fullFps` nothing changes; at or over
   * `reducedFps` it goes straight to reduced; under that, straight to flat.
   */
  fullFps: 26,
  reducedFps: 14,
  /** Kept for the page's session (a world later, a reload) in `sessionStorage`. */
  key: 'gss_tier',
} as const;
