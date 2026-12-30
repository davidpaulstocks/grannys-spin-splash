/** Every number and switch of the dealt 3D arm (docs/SHIP3D_2026-12-30.md): the one experiment that puts the whole 3D game in front of real players. */

/** The kill switch: false and nobody is dealt the arm (every player plays the 2D game, nothing is reported). */
export const WORLD3D_ON = true;

/** Owner's call (30 Dec): the 3D game is for everyone. True: every capable device plays 3D (the 50/50 deal and a saved 'off' are ignored); false: the dealt 50/50 arm again. */
export const WORLD3D_FOR_EVERYONE = true;

/** The factor's name in a funnel tag: `world3d-on/...`, `world3d-off/...`. */
export const WORLD3D_TAG = 'world3d';

/** Survival marks (seconds of live play) reported in each arm, as the depth and HUD arms do. */
export const WORLD3D_ALIVE_MARKS_S = [60, 180] as const;
/** The 3D arm's frame rate is read once at this many seconds of live play, and put in one of `FPS_BUCKETS`. (Only the arm that draws 3D reports it: the name budget has no room for the 2D arm's.) */
export const WORLD3D_FPS_AT_S = 45;
/** Bucket names by their lower edge (fps): under 20, 20 to 29, 30 and over (under 26 for 3 s turns the 3D off by itself). */
export const FPS_BUCKETS = [
  { name: 'lt20', from: 0 },
  { name: '20', from: 20 },
  { name: '30', from: 30 },
] as const;

/**
 * What a device must say it has to be dealt the arm at all. A device that cannot is not dealt: it plays the
 * 2D game, is reported once as `r3d/off/auto` and is in neither arm, so the two arms compare like with like.
 * A browser that does not say (iOS Safari gives neither number) passes; the frame-rate watch has the last word.
 */
export const CAPABLE = {
  /** `navigator.deviceMemory` is 0.25, 0.5, 1, 2, 4 or 8 GB: 2 GB phones fail, 4 GB pass. */
  minMemoryGb: 3,
  minCores: 4,
} as const;
