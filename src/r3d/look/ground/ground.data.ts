/** Every number of the Garden's ground look (docs/GARDEN_LOOK_BRIEF_2026-12-29.md, the ground lane): lawn, grass, trees, undergrowth, fence, contact shade. One switch takes all of it away. */

import { featureOn } from '../../../systems/featureSwitch';
import { overlayPlace } from '../../worlds/overlay';

/** The kill switch: false and the diorama is exactly as it was. `?ground=0` does the same in a test-link build. */
export const GROUND_ON = true;
export const GROUND_PARAM = 'ground';

/** The Garden's ground look: only the Garden's stage wears it (every other place has its own ground in its own picture). */
export const groundOn = (): boolean =>
  (overlayPlace() === '' || overlayPlace() === 'garden') && featureOn(GROUND_PARAM, GROUND_ON);

/** How much of everything a full device and a slow one stand up (the slow one is the stage's `full` false). */
export const COUNT = {
  tufts: { full: 330, low: 120 },
  flowers: { full: 64, low: 26 },
  stones: { full: 12, low: 5 },
  leaves: { full: 30, low: 10 },
  twigs: { full: 9, low: 3 },
  decals: { full: 9, low: 5 },
  daisies: { full: 40, low: 14 },
  clumpsPerCrown: { full: 30, low: 18 },
  hedgeClumps: { full: 34, low: 16 },
  weeds: { full: 46, low: 20 },
  moss: { full: 18, low: 8 },
} as const;

/** The middle lane kept clear for the landing and the aim cues: half width (share of the view's half width) at the play plane, and how far back it narrows to nothing. */
export const LANE = { half: 0.5, nearZ: -0.35, farZ: -1.05 } as const;

/** Seen heights of the small things, as a share of the view's height (tall, wide); each is varied by its own dice. */
export const SIZE = {
  tuft: { tall: 0.032, wide: 0.05 },
  flower: { tall: 0.07, wide: 0.105 },
  stone: { tall: 0.02, wide: 0.032 },
  leaf: { tall: 0.012, wide: 0.02 },
  mushroom: { tall: 0.028, wide: 0.044 },
  tree: { tall: 0.3, wide: 0.46 },
  hedge: { tall: 0.07, wide: 0.11 },
} as const;

/** Colours (0 to 1): natural, a little dull, with a few clear accents. */
export const PALETTE = {
  greens: [
    [0.35, 0.55, 0.28],
    [0.41, 0.62, 0.3],
    [0.27, 0.47, 0.25],
    [0.48, 0.67, 0.31],
    [0.23, 0.4, 0.24],
  ],
  ink: [0.12, 0.2, 0.18],
  /** The warm glow on the sun side of a leafy crown. */
  glow: [1.16, 1.08, 0.78],
  /** The cool shade side of a crown. */
  shade: [0.66, 0.78, 0.8],
} as const;

/** How the middle ground sits back: its colour is pulled toward grey and dimmed by this much in the middle, and by none at the frame's edges. */
export const CALM = { desaturate: 0.3, dim: 0.06 } as const;

/** Wind of the plants (share of the stage's wind), by kind. */
export const WIND = { tuft: 0.9, flower: 0.8, clump: 0.35, weed: 0.7 } as const;

/** The one dice's seed: the same garden every time. */
export const SEED = 4173;
