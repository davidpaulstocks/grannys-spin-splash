/** Every number of the exits: which way of going each creature has, how long it is watched, and when one goes splat on the glass (docs/COMBAT_FEEL_2026-12-30.md, U9). Lengths are logical px, times seconds of the game's own time unless they say ms. */

/** The kill switches; `?exits=0` and `?splat=0` in a test link do the same for one page load. */
export const EXITS_ON = true;
export const SPLAT_ON = true;

/**
 * How a creature leaves once its hold is over: over the fence and away; down in a spiral; let go and
 * zipping about; flattened and toppled; splatted and oozing off; faded like mist; or its coins (as it was).
 */
export type ExitClass = 'ground' | 'flier' | 'balloon' | 'heavy' | 'soft' | 'ghost' | 'treat';

/** Those that are not what they look like by how they move (`exitClass.ts` reads the rest off the creature). */
export const EXIT_CLASS_OF: Readonly<Record<string, ExitClass>> = {
  balloons: 'balloon',
  balloon_dog: 'balloon',
  rubber_duck: 'balloon',
  rubber_chicken: 'balloon',
  piggy_zeppelin: 'balloon',
  gang_k_chicken: 'balloon',
  gang_toy_chick: 'balloon',
  gang_ff_hen: 'balloon',
  jelly: 'soft',
  tea_towel: 'soft',
  long_johns: 'soft',
  string_vest: 'soft',
  sock_puppet: 'soft',
  wig: 'soft',
  mop: 'soft',
  dust_bunny: 'soft',
  bloomers: 'soft',
  gang_slug: 'soft',
  gang_ff_wig: 'soft',
  umbrella: 'soft',
  dust_sheet: 'soft',
  candyfloss: 'soft',
  tea_cosy_ghost: 'ghost',
  gnome: 'heavy',
  gang_gnome: 'heavy',
  gang_snail: 'heavy',
  tumble_dryer: 'heavy',
  dodgem: 'heavy',
  watering_can: 'heavy',
  grumpy_pot: 'heavy',
  gang_k_pot: 'heavy',
  gang_k_dryer: 'heavy',
  gang_toy_robot: 'heavy',
  gang_toy_tower: 'heavy',
  gang_wk_colander: 'heavy',
  gang_ff_dodgem: 'heavy',
  tea_tray_saucer: 'flier',
};
/** Anyone this big, or who took this many splashes, is heavy unless the table says otherwise. */
export const HEAVY = { size: 230, hp: 3 } as const;

export interface ExitSpec {
  /** How long it is watched, s. */
  readonly seconds: number;
  /** It tumbles as a flung body does; the rest are posed by the exit alone. */
  readonly tumble: boolean;
  /** What it does near its end, and when (share of `seconds`). */
  readonly mark: { readonly at: number; readonly kind: 'twinkle' | 'puff' | 'thud' | 'drops' };
}

export const EXITS: Readonly<Record<Exclude<ExitClass, 'treat'>, ExitSpec>> = {
  ground: { seconds: 0.66, tumble: true, mark: { at: 0.93, kind: 'twinkle' } },
  flier: { seconds: 0.7, tumble: false, mark: { at: 0.9, kind: 'puff' } },
  balloon: { seconds: 0.8, tumble: false, mark: { at: 0.96, kind: 'puff' } },
  heavy: { seconds: 0.8, tumble: false, mark: { at: 0.58, kind: 'thud' } },
  soft: { seconds: 0.6, tumble: false, mark: { at: 0.02, kind: 'drops' } },
  ghost: { seconds: 0.6, tumble: false, mark: { at: 0.85, kind: 'twinkle' } },
};

/** Over the fence: up this far at most, across this far along the blow, `turns` head over heels, smaller to `small`. */
export const GROUND = {
  up: 260,
  upLeast: 90,
  across: 170,
  turns: 1.25,
  small: 0.3,
  peakAt: 0.62,
} as const;
/** The spiral: how far it drops, how wide it circles, how often. */
export const FLIER = {
  drop: 300,
  dropLeast: 70,
  wide: 58,
  circles: 2.1,
  along: 70,
  small: 0.7,
} as const;
/** Let go: it climbs in loops, smaller as its air goes. */
export const BALLOON = {
  climb: 230,
  wide: 130,
  loops: 1.7,
  bob: 46,
  small: 0.2,
  flutter: 0.16,
} as const;
/** Flat, up again, over it goes. Shares of its time. */
export const HEAVY_FALL = {
  flatAt: 0.1,
  upAt: 0.26,
  downAt: 0.58,
  flat: 0.45,
  wide: 1.32,
  tall: 1.12,
  bounce: 0.12,
  fadeAt: 0.82,
} as const;
/** Splat, then it oozes away. */
export const SOFT = {
  flatAt: 0.1,
  flat: 0.6,
  wide: 1.5,
  end: 0.3,
  endWide: 1.85,
  /** It quivers this much, then runs away into the grass from here on. */
  wobble: 0.28,
  oozeAt: 0.45,
  fadeAt: 0.62,
} as const;
export const GHOST = { rise: 110, sway: 26, wide: 0.5 } as const;

/** A drawn exit stays this far inside the play area for its first `clearS` seconds (share of its size). */
export const EXIT_AREA = { inset: 0.3, clearS: 0.25 } as const;
/** The least feel plays exits this much shorter and without their marks. */
export const EXIT_MIN_SCALE = 0.75;
/** A flung body leaves puffs for this share of its exit. */
export const TRAIL_SHARE = 0.3;

/** The glint where one vanishes, and the spark of a drop lost: sizes against the creature, ms, how many at once. */
export const SPARKS = {
  pool: 6,
  depth: 47,
  twinkle: 0.8,
  twinkleMs: 280,
  drop: 0.55,
  dropMs: 180,
  turn: 1.6,
} as const;

/** One that goes splat on the glass. Times here are real ms. */
export const GLASS = {
  /** Never again within this long of the last. */
  gapMs: 2500,
  /** One kill in this many, besides every bullseye and every `chainEvery`th of a chain. */
  oneIn: 6,
  chainEvery: 5,
  /** Its width: a share of the screen's, never more than this share of the screen's height (sideways). */
  wide: 0.45,
  tallMost: 0.42,
  /** Where it hits the glass: this far down the play area, and never nearer a side than this share of its width. */
  downAt: 0.4,
  sideClear: 0.55,
  /** Flying at the eye; flat and quivering; sliding; dropping off; the smear left behind, wiped. */
  flyMs: 180,
  flatMs: 130,
  slideMs: 300,
  dropMs: 140,
  wipeMs: 320,
  /** A boss winding up clears the glass in this long. */
  clearMs: 80,
  /** How flat it is as it lands, and how far it slides (shares of its width). */
  squash: 0.72,
  spread: 1.22,
  slide: 0.34,
  fall: 0.9,
  smearWide: 1.15,
  smearAlpha: 0.62,
  tilt: 0.3,
  /** Over the play and under the words. */
  depth: 48,
} as const;
