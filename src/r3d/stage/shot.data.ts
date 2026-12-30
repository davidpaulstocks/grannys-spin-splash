/** Every number of V4's camera shots and bomb streaks (docs/V4_CAMERA_FX_2026-12-30.md). All of it moves only the stage's eye with the play plane pinned, so no hit area can move. */

import { featureOn } from '../../systems/featureSwitch';

/** The kill switch: false and the stage and bomb are exactly as before V4. `?v4cam=0` does the same in a test-link build. */
export const V4CAM_ON = true;
export const V4CAM_PARAM = 'v4cam';
export const v4camOn = (): boolean => featureOn(V4CAM_PARAM, V4CAM_ON);

/** Shares of the eye's distance, seconds. */
export const SHOT = {
  /** A world's fly-in: the eye starts high, far and a little to one side and glides down to its rest. It gives way the moment a finger or mouse takes the aim. */
  entry: { dolly: 0.2, y: -0.045, x: 0.07, s: 1.7, lowScale: 0.5, lowS: 1.0 },
  /** How fast a charge or press hushes a shot that is still running, ms. */
  hushTauMs: 140,
  /** The villain's gloat: a slow push in on him, ms to settle. */
  gloat: { dolly: -0.1, y: -0.02, tauMs: 700 },
  /** The orbit when the cage breaks: the eye swings out to one side and back, pushing in, over `s` seconds. */
  orbit: { x: 0.1, dolly: -0.07, y: 0.01, s: 1.6 },
  /** The pull-back as a place is won: the whole scene is shown. */
  win: { dolly: 0.12, y: 0.02, tauMs: 600 },
  /** A big pop (two or more at once) and the end of a chain kick the eye harder than one pop does. */
  bigPop: { from: 2, perExtra: 0.4 },
  chain: { from: 3, links: 6 },
} as const;

/** The speed streak behind a flying bomb: a thin cone trailing it, longer the faster it goes (units are the bomb's own radii). */
export const STREAK = {
  /** Length in radii a radius of speed per frame earns, the most it grows to, and the speed under which none is drawn. */
  gain: 1.6,
  maxLen: 5.5,
  minSpeed: 0.25,
  lowMaxLen: 3,
  width: 0.85,
  opacity: 0.38,
  /** How much longer than its shape the bomb itself is smeared at full speed. */
  smear: 0.35,
} as const;

/** The streak's colour behind a shot that has none of its own (pale water blue). */
export const STREAK_TINT = 0xbfe6ff;
