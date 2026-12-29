/**
 * The Garden's big rewarding moments (the owner: "an Angry Birds level of like engaging, fun, beauty...
 * make sure there's some big rewarding moments"): the first pop, the callouts, the Rainbow Splash a long
 * chain earns, the padlock that bursts in the middle of the stage, the golden chest runner, the villain's
 * landing, his defeat's fireworks and the freed singer's. Every number is here; `GARDEN_MOMENTS_ON = false`
 * leaves the game exactly as it was. `?moments=0` / `?moments=1` in a test-link build (1: in every place).
 */

/** The kill switch. */
export const GARDEN_MOMENTS_ON = true;

/** Where they play. */
export const MOMENT_PLACES: readonly string[] = ['garden'];

/** Each moment's own switch. */
export const MOMENT_PARTS = {
  firstPop: true,
  callouts: true,
  rainbow: true,
  padlock: true,
  runner: true,
  bossLanding: true,
  fireworks: true,
} as const;

/** Depths: over the creatures (10) and the scene's effects (30), under the HUD (60 and up) unless said. */
export const MOMENT_DEPTH = {
  /** Fireworks bloom behind the creatures, in front of the painting. */
  sky: 4,
  runner: 12.6,
  rainbow: 24,
  fx: 31,
  lock: 34,
  word: 58,
} as const;

/** The pools (a slow phone or any touch screen draws the second figure). */
export const POOL = {
  shocks: [12, 7] as readonly [number, number],
  bits: [90, 30] as readonly [number, number],
} as const;

/** The session's first pop. */
export const FIRST_POP = {
  slowMs: 170,
  zoom: 0.06,
  lean: 0.08,
  inMs: 90,
  outMs: 320,
  drops: 16,
  stars: 7,
  notes: 4,
  gain: 0.34,
  /** A pop closer to the screen's side than this is left to the next one, px. */
  edgePx: 70,
} as const;

/** One callout: the chain that shouts it, its word, how big (1 is the first) and its letters' colours. */
export interface Callout {
  readonly at: number;
  readonly word: string;
  readonly size: number;
  readonly colours: readonly string[];
  readonly stars: number;
  readonly notes: number;
}

const GOLD = '#FFC93C';
const PINK = '#FF6BA8';
const BLUE = '#4DB3E5';
const MINT = '#7FD9A8';
const ORANGE = '#FF8A3D';
const CLOUD = '#F5F2E8';

export const CALLOUTS: readonly Callout[] = [
  { at: 5, word: 'NICE!', size: 1, colours: [CLOUD], stars: 0, notes: 2 },
  { at: 10, word: 'WOW!', size: 1.25, colours: [GOLD], stars: 4, notes: 3 },
  { at: 20, word: 'SUPER!', size: 1.4, colours: [PINK, GOLD], stars: 6, notes: 4 },
  { at: 35, word: 'AMAZING!', size: 1.5, colours: [BLUE, MINT, GOLD], stars: 8, notes: 5 },
  {
    at: 50,
    word: 'SPLASHTASTIC!',
    size: 1.6,
    colours: [PINK, ORANGE, GOLD, MINT, BLUE],
    stars: 10,
    notes: 6,
  },
];

export const CALLOUT = {
  /** No two closer than this, ms. */
  gapMs: 1_600,
  /** A callout that cannot show (a badge or a stamp is up) waits this long, then is dropped, ms. */
  waitMs: 700,
  /** Its life: letters pop in one after another, hold, then fly up and fade, ms. */
  letterGapMs: 38,
  letterMs: 200,
  holdMs: 520,
  outMs: 200,
  /** The glyphs' height at size 1 against the baked 64 px type (sideways / upright: an upright view is drawn smaller). */
  scale: [1, 1.2] as readonly [number, number],
  /** Drawn this far above the pop, px, and never wider than this share of the view. */
  liftPx: 90,
  maxWidthShare: 0.86,
  /** Kept this far under the top of the view (the HUD's rows), sideways / upright, px. */
  topPx: [212, 330] as readonly [number, number],
  /** Kept this far from the sides, and how much of the pop's distance from the middle it follows. */
  sidePx: 36,
  follow: 0.55,
} as const;

/** RAINBOW SPLASH: a long chain bends a rainbow over the wall that pops everything it passes. */
export const RAINBOW_SPLASH = {
  /** The chain that earns the first of a scene, and what each later one asks. */
  firstAt: 15,
  laterAt: 30,
  /** At least this long between two, ms of play. */
  gapMs: 24_000,
  /** The world holds its breath first, ms (never on a slow phone). */
  holdMs: 80,
  /** The rainbow's head crosses the wall in this long, then the whole arc stands and fades, ms. */
  sweepMs: 720,
  standMs: 520,
  fadeMs: 420,
  /** The arc is drawn in this many wedges. */
  wedges: 26,
  /** At most this many pops, each at this share of a normal pop's pay, and the chain grows by at most this. */
  maxPops: 14,
  payScale: 0.5,
  chainAdd: 2,
  /** Pops in one frame at most, and the crowd it waits for. */
  popsAFrame: 1,
  crowd: 5,
  /** In a first-ever player's opening it asks for this chain. */
  openingAt: 20,
  notes: 6,
} as const;

/** A padlock breaks: it leaps off the cage to the middle of the stage, strains, springs open and bursts into gold. */
export const LOCK_MOMENT = {
  flyMs: 300,
  strainMs: 230,
  /** Open, it hangs this long, then drops away, ms. */
  openMs: 190,
  fallMs: 420,
  /** Its height at the middle, px (sideways / upright), and where that is (share of the play area's height). */
  heightPx: [210, 270] as readonly [number, number],
  yShare: 0.5,
  slowMs: 180,
  zoom: 0.05,
  coins: [18, 9] as readonly [number, number],
  stars: [16, 8] as readonly [number, number],
  notes: 5,
  gain: 0.36,
} as const;

/** The chest runner: a golden creature making off with a treasure chest on its head; soak it and it drops the prize. */
export const RUNNER = {
  /** The first one runs this long after the first padlock breaks (the wall is empty then), ms. */
  afterLockMs: 700,
  /** Later ones: this much open play apart, ms. */
  gapMs: 24_000,
  retryMs: 500,
  /** Splashes it takes to drop the chest (sideways / upright: a phone is slower on the trigger). */
  hits: [3, 2] as readonly [number, number],
  crossMs: 5_600,
  /** The villain (or anything else that takes the stage) is coming: it bolts, this many times as fast. */
  bolt: 2.6,
  /** The creature's height and the chest's, px (sideways / upright). */
  heightPx: [116, 150] as readonly [number, number],
  chestShare: 0.78,
  /** The open chest is kept this far from the sides, px. */
  keepPx: 190,
  hopPx: 34,
  hopsPerS: 2.6,
  /** Where it runs: share of the play area's height from the top (its feet). */
  rowShare: 0.93,
  hitShare: 0.75,
  /** A splash stops it in its tracks this long, ms. */
  stunMs: 340,
  /** What a splash and the chest pay, in clean pops of the creature it copies (no chain multiple on the chest). */
  hitPay: 1,
  chestPay: 32,
  /** The chest: drops, rattles, opens, stands, ms. */
  dropMs: 260,
  rattleMs: 330,
  standMs: 1_150,
  fadeMs: 260,
  coins: [26, 12] as readonly [number, number],
  stars: [18, 8] as readonly [number, number],
} as const;

/** The villain lands on the stage. */
export const BOSS_LANDING = {
  zoom: 0.07,
  lean: 0.2,
  inMs: 90,
  outMs: 360,
  dust: [18, 8] as readonly [number, number],
  /** Seen on the stage this long and moving slower than this (px a second) he has landed. */
  afterMs: 220,
  stillPxPerS: 120,
} as const;

/** Fireworks: from the villain's last hit until the cage takes the stage, and over the freed singer. */
export const FIREWORKS = {
  /** One every this many ms (light mode: the second figure). */
  everyMs: [260, 480] as readonly [number, number],
  /** A flower's reach, share of the view's width (sideways / upright), and the stars it lets fall. */
  radiusShare: [0.13, 0.24] as readonly [number, number],
  bits: [7, 3] as readonly [number, number],
  /** Never more than this long after his fall, ms. */
  maxMs: 5_200,
  /** Over the freed singer, this many. */
  freed: [7, 4] as readonly [number, number],
  freedGapMs: 210,
  /** Stars out of the cage as it bursts. */
  burstStars: [20, 9] as readonly [number, number],
} as const;
