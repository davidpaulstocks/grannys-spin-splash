/**
 * Every number of the LIVE hand-over between two places (live/): from the third padlock the next
 * place is built hidden while a stamp over the old place's last frame says the place is complete,
 * then dissolves into the new place already live while a slim bus strip rides across the top.
 * Times are ms, sizes logical px. (Poki mobile playtest of build 19j: 3 of 4 players left during
 * the old full-screen map ride, because the live place under it was invisible.)
 */

/** The scene's key. */
export const LIVE_SCENE = 'LiveHandover';
/** Set false to ride the full-screen map between places again (TourBus). */
export const LIVE_HANDOVER_ON = true;

/** The stamp's frame: dissolves into the new place this long. */
export const DISSOLVE_MS = 350;

/** The strip's phases, ms: slides in, the bus drives, the new place's name lands, slides out (3.5 s in all). */
export const STRIP_PHASES = { inMs: 250, driveMs: 2400, arriveMs: 600, outMs: 250 } as const;

/** A press speeds the scene up this many times (the strip then ends within 0.4 s); it counts from this long after the scene opened. */
export const LIVE_SKIP_SPEED = 10;
export const LIVE_PRESS_FROM_MS = 300;
/** A press ends the strip within this long. */
export const LIVE_PRESS_STRIP_MS = 400;

/** The frozen last frame of the old place is kept under this texture key. */
export const FREEZE_KEY = 'live-freeze-frame';

/** The strip's look on a phone held upright (bigger: a logical px is about half a screen px there) and on a sideways screen. */
export interface StripSize {
  readonly height: number;
  readonly icon: number;
  readonly labelShare: number;
  readonly busWidth: number;
  /** Type tiers of the place's name and its "n / 25" badge. */
  readonly nameTier: 'menuBody' | 'bodyL';
  readonly badgeTier: 'bodyL' | 'bodyM';
  readonly nameDy: number;
  readonly badgeDy: number;
}
export const STRIP_SIZES: { readonly upright: StripSize; readonly sideways: StripSize } = {
  upright: {
    height: 96,
    icon: 68,
    labelShare: 0.46,
    busWidth: 34,
    nameTier: 'menuBody',
    badgeTier: 'bodyL',
    nameDy: -16,
    badgeDy: 20,
  },
  sideways: {
    height: 72,
    icon: 52,
    labelShare: 0.3,
    busWidth: 26,
    nameTier: 'bodyL',
    badgeTier: 'bodyM',
    nameDy: -12,
    badgeDy: 15,
  },
};

/** The strip: gaps to the pill and the pause button, padding, label caps and plate look. */
export const STRIP = {
  gap: 12,
  pad: 10,
  iconGap: 6,
  labelMax: 190,
  maxWidth: 620,
  dots: 14,
  dotSize: 8,
  plateAlpha: 0.92,
  rim: 4,
  radius: 18,
  depth: 600,
} as const;

/** The stamp over the old place: where it stands (share of the view's height), the medal's slam, the dimming of the frozen frame. */
export const STAMP = {
  medalY: 0.3,
  bannerGap: 36,
  coinGap: 54,
  popMs: 320,
  fitShare: 0.92,
  dim: 0xd0d0d0,
  depth: 560,
  sparks: 10,
} as const;
