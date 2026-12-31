/**
 * Every number of the wheel of worlds (docs/WHEEL_OF_WORLDS_STRATEGY_2026-12-31.md): a prize wheel of
 * world pictures after every win that reveals the next world. The next world is chosen and saved long
 * before the spin shows (`chooser.ts`), so the spin is theatre over a fair result. Rules are pure in
 * `chooser.ts`, `stage.ts` and `wheelFrame.ts`; the looks are in `WheelView.ts`.
 */

/** The kill switch: false and the Carnival is the linear journey for everyone (no arm is dealt). */
export const WHEEL_ON = true;

/** The kill switch of the uplifted wheel (the big arc of world pictures and the aeroplane fly-over of the painted map): false and the earlier wheel and paper-map flight play. `?wheeluplift=0` does the same in test-link builds. */
export const WHEEL_UPLIFT_ON = true;

/** How many worlds the journey holds (the wheel's lap). */
export const WHEELS_WORLDS = 25;

/** Segments on the wheel at most, and the fewest worth spinning (fewer: the world just starts). */
export const SEGMENTS_MAX = 8;
export const SEGMENTS_MIN = 2;

/** Timings of the spin, ms (the beat is `idle + spin + land`). */
export const WHEEL_TIME = {
  /** The wheel turns slowly and waits for a pull this long, then spins by itself. */
  idleMs: 700,
  spinMs: 1200,
  landMs: 350,
  /** The map flight after the landing (the jet swoops to the world; a press skips). */
  flightMs: 1000,
};

/** The uplifted wheel's beat: a quick wait, a spin through many worlds, the landing, then the aeroplane's fly-over of the map (about 3.5 s; a press hurries it). */
export const UPLIFT_TIME = { idleMs: 100, spinMs: 1150, landMs: 300, flightMs: 1900 };

/** The uplifted wheel on a slow device: a shorter spin, and no flight after the landing (`flightMs` 0; `src/slowfight/quickStart.ts` says when). */
export const LIGHT_TIME = { idleMs: 100, spinMs: 900, landMs: 300, flightMs: 0 };

/** The uplifted wheel's first-ever intro: a little quicker (about 3.1 s; a press skips). */
export const UPLIFT_INTRO_TIME: WheelTimes = {
  idleMs: 200,
  spinMs: 1100,
  landMs: 300,
  flightMs: 1500,
};

/** The wheel's timings (`WHEEL_TIME` or `INTRO_TIME`). */
export interface WheelTimes {
  readonly idleMs: number;
  readonly spinMs: number;
  readonly landMs: number;
  readonly flightMs: number;
}

/** The first-ever launch's intro: the wheel spins by itself, as if someone else were pulling it, and lands on the Garden (about 2.2 s, a press skips). */
export const INTRO_TIME: WheelTimes = { idleMs: 250, spinMs: 1000, landMs: 300, flightMs: 700 };

/** Show the wheel spin by itself at a first-ever launch. Off since 2026-12-31 (the owner: it "spins super fast then says disco but puts me in garden"): the first wheel a player sees is the one after the Garden is won. (Was: the `wheel` arm's on side only; `?wheelintro=0` in test-link builds). It is dropped, never waited for, if its pictures are not in by the time the Garden is ready. */
export const WHEEL_FIRST_INTRO = false;

/** The wheel turns this many whole turns in a spin (before the landing angle). */
export const SPIN_TURNS = 2;
/** The idle wheel's turn, radians a second. */
export const IDLE_SPEED = 0.9;

/**
 * The tiers (judgement, from each world's own data; the check is the pace test at stages 2, 5 and
 * 12). A world's numbers at a given stage are the same whichever world it is (`stage.ts`); what
 * differs between worlds is its boss's attack kind (`placeBosses.data.ts`): `bomber` (straight
 * volleys of 3 to 7) and `sprinkler` (rain of 6 to 14) are the gentlest to read; `fanner` fans of 5
 * to 9 need a sideways dodge; `ringer` rings of 8 to 14 close the whole floor and are the hardest.
 * Tier 1 is bombers and sprinklers (13 worlds), tier 2 fanners and the two earliest ringers (7), tier
 * 3 the five other ringers.
 */
export const WORLD_TIER: Readonly<Record<string, 1 | 2 | 3>> = {
  garden: 1,
  kitchen: 1,
  workshop: 1,
  bowling: 1,
  cricket: 1,
  car: 1,
  saloon: 1,
  jungle: 1,
  beach: 1,
  sea: 1,
  mountains: 1,
  antarctica: 1,
  disco: 1,
  toyshop: 2,
  stadium: 2,
  train: 2,
  dino: 2,
  castle: 2,
  funfair: 2,
  office: 2,
  desert: 3,
  speedboat: 3,
  ship: 3,
  haunted: 3,
  space: 3,
};

/**
 * The showcase eight: tier 1 only (gentle), and as unlike each other as the worlds allow (under the
 * water, a night club, ice, jungle, sunshine, the west, alpine, a road). Stages 2 to 4 draw only from
 * these. Dinosaur Valley, the Pirate Ship and the Space Station are the owner's wish for world two but
 * are fanners and ringers: swap one in by editing this line once the pace test has passed it.
 */
export const SHOWCASE: readonly string[] = [
  'sea',
  'disco',
  'antarctica',
  'jungle',
  'beach',
  'saloon',
  'mountains',
  'car',
];

/** The first spin of a new player is drawn from these three only. */
export const FIRST_SPIN: readonly string[] = ['sea', 'disco', 'beach'];

/** With this many worlds freed when the next is played: the showcase up to `showcaseTo`, tier 2 opens from `tier2From`, everything from `allFrom`. */
export const POOL_STAGES = { showcaseTo: 3, tier2From: 4, allFrom: 12 } as const;

/** Whether a world is indoors, and whether it is lit at night: the contrast weighting keeps the next world unlike the last. */
export const WORLD_LOOK: Readonly<
  Record<string, { readonly indoor: boolean; readonly night: boolean }>
> = {
  garden: { indoor: false, night: false },
  kitchen: { indoor: true, night: false },
  workshop: { indoor: true, night: false },
  toyshop: { indoor: true, night: false },
  funfair: { indoor: false, night: true },
  disco: { indoor: true, night: true },
  bowling: { indoor: true, night: true },
  office: { indoor: true, night: false },
  stadium: { indoor: false, night: false },
  cricket: { indoor: false, night: false },
  car: { indoor: true, night: false },
  train: { indoor: true, night: false },
  saloon: { indoor: true, night: true },
  desert: { indoor: false, night: false },
  jungle: { indoor: false, night: false },
  dino: { indoor: false, night: false },
  beach: { indoor: false, night: false },
  speedboat: { indoor: false, night: false },
  ship: { indoor: false, night: false },
  sea: { indoor: true, night: false },
  castle: { indoor: true, night: true },
  haunted: { indoor: false, night: true },
  mountains: { indoor: false, night: false },
  antarctica: { indoor: false, night: false },
  space: { indoor: true, night: true },
};

/** The golden segment: from this many spins landed a segment wears gold; one spin in 1/chance lands on it; `streakForGold` freed in a row with no villain win makes the next spin golden for certain. */
export const GOLD = { fromSpin: 2, chance: 0.2, streakForGold: 3, goldMultiplier: 2 } as const;

/** How much a world unlike the last (indoor and night each) is favoured over one like it. */
export const CONTRAST_WEIGHT = 1;

/** The wheel's pictures, painted in Google Flow and fetched on demand; each falls back to the baked drawing when its file is not there. All under `public/sprites/wheel/`. */
export const WHEEL_PICTURES = {
  rim: { key: 'wheel_rim', path: 'sprites/wheel/wheel_rim.webp' },
  hub: { key: 'wheel_hub', path: 'sprites/wheel/wheel_hub.webp' },
  /** Granny's jet the right way up over a gold needle that points down (`tools/make-jet-pointer.py`). */
  pointer: { key: 'wheel_jet_pointer', path: 'sprites/wheel/jet_pointer.webp' },
  jet: { key: 'wheel_jet', path: 'sprites/wheel/jet.webp' },
  peg: { key: 'wheel_peg', path: 'sprites/wheel/wheel_peg.webp' },
  segFrame: { key: 'wheel_seg_frame', path: 'sprites/wheel/wheel_seg_frame.webp' },
  segGold: { key: 'wheel_seg_gold', path: 'sprites/wheel/wheel_seg_gold.webp' },
  burst: { key: 'wheel_burst', path: 'sprites/wheel/wheel_burst.webp' },
  glow: { key: 'wheel_glow', path: 'sprites/wheel/wheel_glow.webp' },
  backdrop: { key: 'wheel_backdrop', path: 'sprites/wheel/wheel_backdrop.webp' },
} as const;

/** The wheel's looks (shares of the wheel's radius unless said): the medallion's size and distance from the hub, the peg and hub sizes, the colours. */
export const WHEEL_LOOK = {
  medallion: 0.5,
  medallionAt: 0.64,
  pegR: 0.04,
  hubR: 0.17,
  pointerLen: 0.36,
  goldColour: 0xffc93c,
  rimColour: 0xff6ba8,
  paperColour: 0xf5f2e8,
  inkColour: 0x1f2138,
  sliceColours: [0x4db3e5, 0xffc93c, 0x7fd9a8, 0xff8a3d] as readonly number[],
} as const;

/** Which of the painted pictures are in `public/sprites/wheel/` (a test keeps this in step with the folder). Anything not listed is drawn by the baked fallback and never requested. */
export const WHEEL_ART_READY: readonly (keyof typeof WHEEL_PICTURES)[] = [
  'rim',
  'hub',
  'pointer',
  'jet',
  'peg',
  'segFrame',
  'segGold',
  'burst',
  'glow',
  'backdrop',
];

/** The pictures the wheel on the win card fetches (the uplifted wheel draws the painted stage behind itself). */
export const WHEEL_CARD_ART: readonly (keyof typeof WHEEL_PICTURES)[] = [
  'backdrop',
  'rim',
  'hub',
  'pointer',
  'jet',
  'peg',
  'segFrame',
  'segGold',
  'burst',
  'glow',
];

/** The wheel overlay scene's key (kept here so launching it does not load the scene's code). */
export const WHEEL_LAUNCH_SCENE = 'WheelLaunchScene';
