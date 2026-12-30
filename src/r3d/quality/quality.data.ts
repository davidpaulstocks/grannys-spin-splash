/** Which picture a device gets, and how it is chosen and stepped down (docs/LOWEND_TIERS_2026-12-30.md). Every number of the quality ladder is here. */

/** The kill switch: false, or `?tiers=0` in a test link, and the old cliff comes back (full, then one try lighter, then the 3D is off). `?tier=full|mid|reduced|flat` holds one tier in a test link. */
export const TIERS_ON = true;

/**
 * full (tier A): everything. mid (B): creatures stay as 3D bodies (a few only) but no weather, drifters, glow, haze,
 * streaks or camera extras, and fewer pixels. reduced (C): creatures as stickers, still fewer pixels. flat: the painted
 * Garden, no stage (the last resort, only at a crawl).
 */
export type Tier = 'full' | 'mid' | 'reduced' | 'flat';

/** What a tier draws. `ratio` is the most device pixels a CSS pixel the 3D canvases use. */
export interface TierPlan {
  readonly sharp: boolean;
  readonly bodies: boolean;
  /** The most 3D creature bodies drawn at once (a boss is never counted out). */
  readonly bodyCap: number;
  readonly ratio: number;
  /** Weather and drifting scenery (leaves, snow, balloons, birds). */
  readonly env: boolean;
  /** The gold light behind every coin. */
  readonly glow: boolean;
  /** Fog, light shafts, dust and floating petals. */
  readonly air: boolean;
  /** The speed streak behind a bomb. */
  readonly streaks: boolean;
  /** The camera's breath and the stage's drama extras. */
  readonly camera: boolean;
}

export const TIER_PLANS: Readonly<Record<Tier, TierPlan>> = {
  full: { sharp: true, bodies: true, bodyCap: 99, ratio: 2, env: true, glow: true, air: true, streaks: true, camera: true },
  mid: { sharp: false, bodies: true, bodyCap: 10, ratio: 1.5, env: false, glow: false, air: false, streaks: false, camera: false },
  reduced: { sharp: false, bodies: false, bodyCap: 0, ratio: 1.25, env: false, glow: false, air: false, streaks: false, camera: false },
  flat: { sharp: false, bodies: false, bodyCap: 0, ratio: 1.25, env: false, glow: false, air: false, streaks: false, camera: false },
};

/** What the reduced tier draws where everything is one canvas (docs/LEAN3D_2026-12-30.md): that pays for a few 3D bodies, which stay the last thing given up before the 3D itself. */
export const LEAN_REDUCED: TierPlan = { ...TIER_PLANS.reduced, bodies: true, bodyCap: 6 };

export const TIER = {
  /** A window's frame rate asks for: at or over `fullFps` full, at or over `midFps` mid, else reduced. Never flat (that needs `offFps`). */
  fullFps: 40,
  midFps: 28,
  /** One tier a window, unless the window is under this: then two (a mid tier would not save it, so it is not tried first). */
  skipFps: 10,
  /** At the lowest tier, this many windows in a row under `offFps` turn the 3D off (the last resort; nothing is shown). */
  offFps: 8,
  offWindows: 2,
  /** The watch: frames in the first `graceMs` after a start or a step are not counted (shaders are being made); then each window is `windowMs` long. */
  graceMs: 1200,
  windowMs: 2000,
  /** Kept for the page's session (a world later, a reload) in `sessionStorage`. */
  key: 'gss_tier',
} as const;

/** The tier a device starts at, from what it says about itself (before anything is measured). */
export const START = {
  /** An Android phone with at least this much memory and this many cores starts full. */
  fullMemoryGb: 8,
  fullCores: 8,
  /** ... or mid at this much (one that does not say starts mid). */
  midMemoryGb: 4,
  midCores: 6,
} as const;

/** The longest frame step the game's own clock takes: a longer frame runs the world slow (at 50 ms a phone under 20 fps showed a stalled game). `oldMs` is the clamp with the switch off. */
export const LAG = { maxMs: 80, oldMs: 50 } as const;
