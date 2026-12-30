/**
 * THE CLEAR GARDEN (docs/GARDEN_CLARITY_2026-12-29.md): every number of the ten things that make a throw
 * easier to read. Lengths are logical px, shares of the view where said, times as named. Each feature has
 * its own switch here and a test link: `?<name>=0` turns that one off, `?clarity=0` all of them.
 */

/** The master kill switch, and the one place it plays in. */
export const CLARITY_ON = true;
export const CLARITY_PLACE = 'garden';
export const CLARITY_PARAM = 'clarity';

/** The features, by the name of their test link. */
export const CLARITY_FEATURES = {
  /** The previewed arc fades out early, and is gone once the player has the hang of it. */
  aimpreview: true,
  /** The last stretch of a near miss or a big hit slows down. */
  nearslow: true,
  /** The stage's eye leans after the bomb. */
  follow: true,
  /** The creature that would be hit is lit; the rest are a little darker. */
  spot: true,
  /** The bush and the tree wear away under water, and grow back between waves. */
  coverbreak: true,
  /** Leaves shake and fly where a bomb passes or lands. */
  leaves: true,
  /** The stage's layers slide apart as the sling is drawn back. */
  parallax: true,
  /** A golden pigeon along the fence, worth double to a full pull. */
  fencerun: true,
  /** The next launcher hangs on the fence and its plaque fills with gold. */
  postprize: false,
  /** A golden chest on a high shelf, knocked off by a lob. */
  ledge: true,
  /** The chest is a real target (`?chest=0` puts back the old one a lob or two stray shakes could knock down): it stands in the open, glows and points at itself, and opens after `LEDGE.hits` hits. */
  chest: true,
  /** The target chest slides across the far lawn with a countdown ring and opens on ONE hit, with no shelf (`?chestdash=0`: the three-hit standing one). */
  chestdash: true,
} as const;
export type ClarityFeature = keyof typeof CLARITY_FEATURES;

export const PREVIEW = {
  /** Beads are whole up to this share of the way, and gone at the second. */
  whole: 0.34,
  gone: 0.6,
  /** Being short, it is drawn this much stronger. */
  boost: 1.7,
  /** From this many shots of the session it fades, and at the second it is hidden. */
  fadeFromShot: 8,
  hideAtShot: 11,
} as const;

export const NEAR_SLOW = {
  /** The last stretch of the flight, ms of the world's time, and its speed. */
  lastMs: 300,
  scale: 0.4,
  /** Back to full speed over this, ms of real time. */
  easeMs: 180,
  /** At most one in this long, ms of real time. */
  coolMs: 6000,
  /** A miss by no more than this beyond both bodies is near. */
  nearPx: 48,
  /** The villain counts from this pull up. */
  bossPower: 0.8,
} as const;

export const FOLLOW = {
  /** Only a pull at least this strong is followed (0 to 1). */
  fromPower: 0.35,
  /** The eye's slide at the screen's edge and its lean in, shares of the eye's distance. */
  slideX: 0.03,
  slideY: 0.012,
  dolly: 0.045,
  /** Going after it, staying where it landed, and coming home, ms. */
  outTauMs: 260,
  holdMs: 160,
  homeTauMs: 420,
} as const;

export const PARALLAX = {
  /** At a full pull: the slide against the pull's side, and the step back. */
  slideX: 0.022,
  dolly: -0.03,
  tauMs: 150,
} as const;
/** The follow and the parallax together never slide the eye or move it in or out further than this. */
export const EYE_MOST = { x: 0.032, y: 0.014, dolly: 0.05 } as const;

export const SPOT = {
  /** The others' brightness at full strength. */
  dim: 0.85,
  /** Fading in and out, ms. */
  fadeMs: 220,
  /** The rim: how much wider than the creature, how strong, its breath. */
  wide: 1.75,
  alpha: 0.85,
  breathMs: 900,
  tint: 0xfff3b0,
  /** A lit creature is kept until another is this much nearer the aim, and at least this long. */
  keepPx: 60,
  keepMs: 350,
  /** One further from the aim than this is not aimed at. */
  reachPx: 420,
} as const;

export const LEAVES = {
  /** A landing within this many times the leaves' round shakes them, and how hard passing, near and full in do. */
  near: 1.35,
  pass: 0.35,
  beside: 0.5,
  inside: 1.1,
  /** Shaken again by nothing for this long, ms. */
  againMs: 260,
  /** Blades and petals thrown up by a landing on the lawn or in the flower beds: how many (and on a slow phone), the pool. */
  tufts: 5,
  tuftsLight: 3,
  pool: 14,
  lifeMs: 620,
} as const;

/** The flower beds, as shares of the view: left, top, right, bottom. */
export const BEDS = {
  tall: [
    [0, 0.36, 0.17, 0.53],
    [0.78, 0.38, 1, 0.53],
  ],
  wide: [
    [0, 0.26, 0.17, 0.52],
    [0.88, 0.26, 1, 0.55],
  ],
} as const;

export const FENCE_RUN = {
  /** Open play before the first and between two, ms. */
  firstMs: 12_000,
  gapMs: 28_000,
  retryMs: 900,
  /** The tell: a bell and a head over the boards, ms. Then its dash across, ms. */
  tellMs: 900,
  crossMs: 4_600,
  /** Its height, px (sideways, upright), its hop, and how much wider than its body it is hit. */
  heightPx: [84, 112],
  hopPx: 16,
  hopsPerS: 3.1,
  hitShare: 0.72,
  /** What it pays, in clean pops of a creature of the wave; and times this for a shot on the back line. */
  pay: 4,
  double: 2,
  /** On the back line within this, px, for a throw with no depth of its own. */
  linePx: 46,
  fallMs: 900,
} as const;

export const POST = {
  /** The plaque's middle, shares of the view, and its radius, share of the shorter side. */
  at: { tall: { x: 0.8, y: 0.265 }, wide: { x: 0.79, y: 0.245 } },
  r: { tall: 0.115, wide: 0.085 },
  /** Lit pegs round it: one for each part of the price. */
  pegs: 12,
  /** The launcher's picture against the plaque. */
  picture: 1.32,
  popMs: 260,
  depth: 7,
} as const;

export const LEDGE = {
  /** The shelf's top, shares of the view, and the chest's height, px (sideways, upright). */
  at: { tall: { x: 0.4, y: 0.4 }, wide: { x: 0.5, y: 0.385 } },
  chestPx: [88, 100],
  /** The shelf's width against the chest's height, and the gold laid over the painted chest. */
  shelf: 1.9,
  gold: 0xffc93c,
  /** Put up at this wave of the round; it stays until it is knocked down. */
  fromWave: 2,
  /** A lob sends it down at once; other throws only shake it until this many have (the old chest, `?chest=0`). */
  shakes: 2,
  /** The target chest: hits to crack it open, its hit circle (times its height) and how long it shakes per hit, ms. */
  hits: 3,
  hitShare: 0.8,
  hitShakeMs: 360,
  /** Where it stands as a target: out in the open lawn, clear of the bushes (shares of the view). */
  open: { tall: { x: 0.52, y: 0.365 }, wide: { x: 0.55, y: 0.46 } },
  /** The cue: a gold glow breathing round it (a share of its height wider, how strong, its period ms) and the arrow over it. */
  glow: 2.2,
  glowAlpha: [0.3, 0.7],
  glowMs: 1100,
  arrowPx: 34,
  arrowBobPx: 9,
  pipPx: 16,
  /** The bomb's picture passing within this of the chest's middle touches it, times its height. */
  touch: 0.85,
  shakeMs: 520,
  fallMs: 640,
  rattleMs: 330,
  standMs: 1_300,
  fadeMs: 280,
  /** What it pays, in clean pops of a creature of the wave. */
  pay: 20,
  coins: [20, 10],
  stars: [14, 6],
  depth: 7.2,
} as const;
