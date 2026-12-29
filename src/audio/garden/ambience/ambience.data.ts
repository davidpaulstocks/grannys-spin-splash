/**
 * Every number of the Garden's living soundscape (docs/GARDEN_SOUND_2026-12-29.md): birds, leaves, insects,
 * the sling's creak and snap, the climbing chain pips, creatures' small voices, the charge hum, the freed
 * flourish. All synthesised. Nobody has heard any of it: levels are read off offline renders.
 */

/** The kill switch for everything in this folder (and the Garden's older sound). `?gardenaudio=0` in a test-link build. */
export const GARDENAUDIO_ON = true;
export const GARDENAUDIO_PARAM = 'gardenaudio';
/** `?gardenoff=birds,pull` (test-link builds) switches single layers off. */
export const GARDENOFF_PARAM = 'gardenoff';

export type GardenLayer =
  | 'birds'
  | 'leaves'
  | 'insects'
  | 'pull'
  | 'snap'
  | 'chain'
  | 'vocal'
  | 'charge'
  | 'fanfare';

/** Per-layer switches (false: that layer is never built). */
export const LAYERS: Readonly<Record<GardenLayer, boolean>> = {
  birds: true,
  leaves: true,
  insects: true,
  pull: true,
  snap: true,
  chain: true,
  vocal: true,
  charge: true,
  fanfare: true,
};

/** The Garden's key (G major): MIDI of the pentatonic the chain pips and the flourish climb. */
export const KEY = {
  /** G4 A4 B4 D5 E5 then G5 A5 B5. */
  scale: [67, 69, 71, 74, 76, 79, 81, 83] as readonly number[],
  /** The flourish's notes: G major arpeggio up to the octave and a fifth. */
  flourish: [67, 71, 74, 79, 83, 86] as readonly number[],
};

/** The bed's bird layer: gaps (s) at random, and how a busy moment stretches them. */
export const BIRDS = {
  gapS: [3.5, 9] as const,
  /** Gap multiple at full activity (many splashes lately): fewer birds while the player is busy. */
  busyGapMul: 2.2,
  gain: 0.55,
  /** Splashes in the last `activityWindowS` that count as fully busy. */
  fullBusyHits: 8,
  activityWindowS: 6,
} as const;

/** Leaf gusts: a soft rustle that comes and goes on its own. */
export const LEAVES = {
  gapS: [6, 15] as const,
  lenS: [0.8, 1.8] as const,
  gain: 0.35,
  hz: [2200, 3600] as const,
};

/** A drifting insect (a gnat-like double hum, a different voice from the bed's bee). */
export const INSECT = { gapS: [20, 38] as const, lenS: 3.6, hz: [310, 520] as const, gain: 0.16 };

/** The sling's creak: pitch, level and stick-slip rate rise with the pull. */
export const CREAK = {
  noiseHz: [260, 1100] as const,
  toneHz: [95, 260] as const,
  gain: 0.035,
  slipHz: [7, 26] as const,
  /** Below this pull nothing sounds. */
  minLevel: 0.04,
  fadeS: 0.06,
  releaseS: 0.05,
} as const;

/** The snap on release: twang pitch, level by pull; a snap under `minPull` is not played (a nudge). */
export const SNAP = {
  hz0: [520, 880] as const,
  hz1: [160, 240] as const,
  lenS: 0.16,
  gain: 0.1,
  minPull: 0.12,
};

/** The charge hum while a full pull is held, and the boom when the charged bomb lands. */
export const CHARGE = {
  hz: [70, 190] as const,
  gain: 0.06,
  shimmerHz: [880, 1760] as const,
  boom: { hz0: 120, hz1: 34, lenS: 0.8, gain: 0.3 },
};

/** Chain pips: a soft bell per link; climbs the scale. */
export const CHAIN = { gain: 0.06, lenS: 0.22, minChain: 2 };

/** Each creature's voice: a hash of its id picks one of these; the Garden's few named pops stay as they are. */
export const VOCAL = { gain: 0.07, pitchSpread: [0.85, 1.2] as const };

/** The freed flourish (a bandleader joins the collection). */
export const FLOURISH = { gain: 0.09, stepS: 0.07, noteLenS: 0.5 };

/** Ducking: how far the extras duck under a moment and how fast (the bed's own duck uses `AMBIENCE`). */
export const DUCK = { to: 0.35, attackS: 0.05, releaseS: 0.9 };

/** The bed's share left when the band is whole (it is texture under the music, not a layer beside it). */
export const BED_UNDER_BAND = 0.35;
/** Band layers that count as a whole band for the bed's thinning (the bed is at its quietest from here). */
export const BAND_FULL_LAYERS = 6;
