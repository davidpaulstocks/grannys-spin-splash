/** Every number of the slow gears (docs/LOOKSWAP_2026-12-31.md): the floor below the light mode, for a phone that stays at a few frames a second. */

/** The kill switch: false, or `?slowgear=0` in a test link, and no gear is ever engaged (the old behaviour). */
export const SLOW_GEAR_ON = true;

/** What one gear is. Gear 0 is the plain game; each higher gear is cheaper to draw and play. Nothing here changes what the world LOOKS like (2D against 3D): only how much of it is drawn and how often. */
export interface GearSettings {
  /** The canvas's pixels a logical px, at most (null: leave it). */
  readonly renderScale: number | null;
  /** The lean 3D's plate is repainted this many times less often (a multiplier on its frame counts). */
  readonly plateMul: number;
  /** The most 3D creature bodies at once. */
  readonly bodyCap: number;
  /** The light effects mode (fewer droplets, rings, shakes). */
  readonly light: boolean;
  /** The weather, glow, haze, streaks and camera extras are left out. */
  readonly plain: boolean;
  /** A boss's hit points are this share of the usual. */
  readonly bossHp: number;
}

export const GEARS: readonly GearSettings[] = [
  { renderScale: null, plateMul: 1, bodyCap: 99, light: false, plain: false, bossHp: 1 },
  { renderScale: 1, plateMul: 1.6, bodyCap: 8, light: true, plain: true, bossHp: 0.85 },
  { renderScale: 1, plateMul: 2.4, bodyCap: 5, light: true, plain: true, bossHp: 0.7 },
  { renderScale: 0.85, plateMul: 3.2, bodyCap: 3, light: true, plain: true, bossHp: 0.55 },
  { renderScale: 0.75, plateMul: 4.5, bodyCap: 2, light: true, plain: true, bossHp: 0.45 },
];

export const MAX_GEAR = GEARS.length - 1;

/** The frame-rate watch that asks for a lower gear. */
export const GEAR_WATCH = {
  /** Frames this long after a start or a step are not counted (shaders, decoding). */
  graceMs: 2000,
  windowMs: 1000,
  /** `windows` windows in a row under `slowFps` ask for one gear lower (at the next safe moment). */
  slowFps: 20,
  windows: 3,
  /** `crawlWindows` in a row under `crawlFps` is a crawl: the step is taken at once (nothing it changes is the look). */
  crawlFps: 8,
  crawlWindows: 4,
} as const;

/** A boss never has fewer hit points than this, whatever the gear. */
export const MIN_BOSS_HP = 4;

/** On a weak phone the non-essential warm-up (bakes, voices) waits for the first throw, but never longer than this, ms. */
export const WARM_HOLD_MS = 6000;

/** Remembered for the page's session in `sessionStorage`, so the next world (and a reload) start in the gear the phone needs. */
export const GEAR_KEY = 'gss_gear';
