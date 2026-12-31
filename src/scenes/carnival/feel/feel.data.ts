/**
 * Every number of the feel pass (`feel/`): pops that sing a pentatonic climb, the phone's buzz, the
 * boss's finishing blow and the combo's three steps. `FEEL_ON = false` puts the whole pass away and
 * leaves the game exactly as it was.
 */

/** The kill switch for the whole feel pass. */
export const FEEL_ON = true;

/** A pop's note: the place's band's pluck (harp, banjo, guitar...) climbing the key's pentatonic scale with the chain. */
export const POP_SONG = {
  /** The palette role that plays it (a soft plucked instrument in every band). */
  role: 'pluck',
  /** The scale's first note sits at or above this MIDI note (a pluck's sweet middle). */
  floor: 67,
  /** Chain 1 to `climb` climbs the scale (two octaves of a five-note scale); then it starts again. */
  climb: 10,
  /** Never more than this many pop notes ringing at once. */
  maxVoices: 3,
  /** A pop note rings about this long, ms (for the voice count). */
  ringMs: 360,
  /** The least time between two pop notes, ms (a blast's ten pops are a run, not a clump). */
  minGapMs: 70,
  /** Quiet: the band stays the hero. Rises a little with the chain, never past `gainMax`. */
  gain: 0.11,
  gainPerLink: 0.008,
  gainMax: 0.17,
} as const;

/** The full-charge blast's ending: the key's home chord, rolled from the bottom, once. */
export const BLAST_CHORD = {
  /** Chord tones (root, third, fifth, octave) rolled this far apart, s. */
  rollS: 0.045,
  gain: 0.2,
  floor: 60,
} as const;

/** The phone's buzz (Android; iPhones and desktops have none). Every length in ms. */
export const BUZZ = {
  pop: 8,
  /** A pop while the combo is at least `chainFrom` long. */
  chain: 15,
  chainFrom: 3,
  /** A pop while the combo is at least `burstFrom` long: a tiny pattern. */
  burst: [12, 28, 12] as readonly number[],
  burstFrom: 8,
  /** A throw stopped by a shield: two dry ticks, never the single push of a hit. */
  block: [10, 34, 10] as readonly number[],
  /** No two buzzes closer than this (a blast's pops become one buzz). */
  minGapMs: 45,
  /** The charge's rumble: short pulses, further apart at the start of the pull, closest at full. */
  chargePulse: 7,
  chargeGapEmptyMs: 230,
  chargeGapFullMs: 70,
  /** The release of a full blast, and of a part-charged one. */
  blastFull: 40,
  blastPart: 22,
  /** The boss's last hit. */
  bossDown: [30, 40, 60] as readonly number[],
  /** The friend's cage explodes at the win. */
  cageCrash: [90, 40, 30, 30, 20] as readonly number[],
  /** The win and the wheel: the pull let go, a slow peg (never two within `wheelPegGapMs`), the landing, the claim. */
  wheelRelease: 25,
  wheelPeg: 8,
  wheelPegGapMs: 70,
  wheelLand: [30, 40, 80] as readonly number[],
  wheelClaim: 20,
} as const;

/** The boss's finishing blow (the boss's own defeat keeps its exit; this frames it). */
export const FINISH_BLOW = {
  /** The world stands still this long (replacing the defeat's longer hold), ms. */
  freezeMs: 140,
  /** Then slow motion for this long, ms (none on a slow phone): the scene's own slow-mo, 0.3 of real time. */
  slowMs: 400,
  /** The camera leans in toward him by this much zoom and this share of the way, over the slow-mo. */
  zoom: 0.07,
  lean: 0.18,
  zoomInMs: 160,
  zoomOutMs: 380,
  /** The white-gold bloom over him: its widest against his size, its first alpha, how long it takes to fade, ms. */
  bloomScale: 2.6,
  bloomAlpha: 0.85,
  bloomMs: 520,
  /** The screen's soft white-gold wash, peak alpha. */
  washAlpha: 0.16,
  washMs: 300,
  /** Extra coins burst from him (more than a phone's budget would ever take). */
  coins: 18,
  coinsLow: 8,
  /** The rising stinger into the band's home chord (which lands after the band's 650 ms breath). */
  stingerGapS: 0.11,
  stingerGain: 0.26,
  stingerFloor: 60,
} as const;

/** One step of the combo: what it adds on top of the word and kick the combo already shouts. */
export interface ComboTier {
  /** The combo length that reaches it. */
  readonly at: number;
  readonly tier: 1 | 2 | 3;
  /** The world stands still this long, ms (never on a slow phone). */
  readonly hitStopMs: number;
  /** Coins shower from the top (0: none); a slow phone gets `coinsLow`. */
  readonly coins: number;
  readonly coinsLow: number;
  /** The camera leans in a touch, and the screen's edges glow gold (never on a slow phone). */
  readonly zoom: boolean;
  readonly edgeGlow: boolean;
  /** A run up the band's chime: how many notes (0: none) and how loud. */
  readonly runNotes: number;
  readonly runGain: number;
  /** A gold ring at the last pop: its scale (0: none). */
  readonly ring: number;
}

/** The three steps (the combo shouts its own words at 5, 10 and 20: these ride on them). */
export const COMBO_TIERS: readonly ComboTier[] = [
  {
    at: 5,
    tier: 1,
    hitStopMs: 0,
    coins: 0,
    coinsLow: 0,
    zoom: false,
    edgeGlow: false,
    runNotes: 0,
    runGain: 0,
    ring: 1.4,
  },
  {
    at: 10,
    tier: 2,
    hitStopMs: 40,
    coins: 14,
    coinsLow: 6,
    zoom: false,
    edgeGlow: false,
    runNotes: 3,
    runGain: 0.16,
    ring: 2,
  },
  {
    at: 20,
    tier: 3,
    hitStopMs: 80,
    coins: 26,
    coinsLow: 10,
    zoom: true,
    edgeGlow: true,
    runNotes: 5,
    runGain: 0.24,
    ring: 2.8,
  },
];

/** The combo step's medal: size by step, the sunburst's colour by step (gold, orange, pink), timings in ms, px. */
export const STAMP = {
  scale: [0.75, 0.95, 1.25] as readonly number[],
  colours: [0xffc93c, 0xff8a3d, 0xff6ba8] as readonly number[],
  depth: 95,
  liftPx: 70,
  inMs: 220,
  holdMs: 420,
  outMs: 320,
  floatPx: 60,
} as const;

/** The combo's camera lean and its gold edge glow. */
export const COMBO_LOOK = {
  zoom: 0.05,
  lean: 0.07,
  zoomInMs: 90,
  zoomOutMs: 260,
  glowPeak: 0.5,
  glowFadeMs: 900,
  runGapS: 0.07,
  runFloor: 72,
} as const;
