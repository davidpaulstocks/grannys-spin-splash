/**
 * SPECTACLE (docs/GARDEN_SPECTACLE_2026-12-30.md): the Garden got calm and the owner found it empty ("teeny tiny characters... where's
 * the full-on spectacle"). Every number of the lively Garden is here; the rules are in `spectacleRules.ts`. The calm Garden's own
 * numbers (`calm/calm.data.ts`) stay as the base; this table overrides the ones that made it empty. Lengths are logical px.
 */

/** The kill switch: false (or `?spectacle=0` where test links work) is the calm Garden as it was. */
export const SPECTACLE_ON = true;
export const SPECTACLE_PARAM = 'spectacle';
export const SPECTACLE_PLACE = 'garden';

interface Side<T> {
  readonly landscape: T;
  readonly portrait: T;
}

export const SPECTACLE = {
  /** The waves by slot (3 is the golden parade, which keeps its own): throws in all, together, the gap between, speed, the surge at the first instant. */
  waves: {
    landscape: [48, 53, 0, 67, 72],
    portrait: [43, 48, 0, 59, 65],
    group: [3, 3, 3, 3, 4],
    gapMs: [600, 600, 600, 560, 520],
    speed: [0.82, 0.88, 0.92, 0.98, 1.04],
    open: { landscape: 6, portrait: 5 } as Side<number>,
    /** The stage keeps at least this many out while more are due. */
    minAlive: { landscape: 7, portrait: 6 } as Side<number>,
    /** The most out at once (the calm Garden: 5 and 4). */
    most: { landscape: 11, portrait: 9 } as Side<number>,
    singers: 2,
    parade: { fillers: 5 },
  },
  /** The share of the stage the creatures may cover before no more are thrown (it was 0.42 and 0.3). */
  stageShare: { landscape: 0.5, portrait: 0.44 } as Side<number>,
  /** A creature on screen is at least this big: a share more than its table size, never under the floor, never over the cap (a big one stays as it was). */
  size: {
    boost: { landscape: 1.15, portrait: 1.32 } as Side<number>,
    floor: { landscape: 92, portrait: 104 } as Side<number>,
    cap: { landscape: 190, portrait: 150 } as Side<number>,
  },
  /** After the first dozen, one in this many arrivals is a streaker: it crosses this many times as fast. */
  streak: { oneIn: 6, speed: 1.9, after: 12 },
  /** Between waves the flock is this many balloons (it was one). */
  flockSize: 4,
  /** The old fun things that stand beside the gang again (the owner: "it's just fun, you're just blasting things"). */
  fun: {
    /** Their share of what a wave draws. */
    share: 0.4,
    ids: [
      'balloons',
      'rubber_duck',
      'balloon_dog',
      'cupcake',
      'rubber_chicken',
      'sock_puppet',
      'seagull',
      'pigeon',
      'flamingo',
      'bananas',
      'candyfloss',
      'dust_bunny',
      'piggy_bank',
    ] as readonly string[],
    /** The ones that may open the first wave. */
    early: ['balloons', 'rubber_duck', 'cupcake', 'balloon_dog'] as readonly string[],
  },
  /** A chain's show: from this link on, confetti and a ring at the pop; each link adds bits, up to the cap. */
  chain: {
    from: 3,
    confetti: 5,
    perLink: 2,
    confettiMax: 22,
    splashFrom: 5,
    splashDrops: 14,
    ringFrom: 4,
  },
  /** On a slow phone: the same, as this share. */
  lightShare: 0.5,
} as const;
