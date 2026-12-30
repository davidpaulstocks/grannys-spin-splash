/**
 * Every number of the Garden's extra sound (docs/GARDEN_SOUND_2026-12-29.md): an ambience bed under the
 * music, depth-aware impacts, a whoosh for each throw, a pop of each creature's own, and the limiter and
 * voice cap every moment sound goes through. All synthesised; nothing downloaded. Nobody has heard it:
 * every level here is read off an offline render (`__renderGarden`), and is deliberately low.
 */

/** The kill switch: false and none of it is built (also `?sound=0` in a test-link build). */
export const GARDEN_SOUND_ON = true;
/** The one place it plays in. */
export const GARDEN_SOUND_PLACE = 'garden';
/** The bus every Garden sound goes through (in front of the master gain, so mute and ad fades cover it). */
export const GARDEN_BUS = 'garden';

/** Voices sounding at once across the one-shots (moments, whooshes, creatures, tails); the quietest are refused. */
export const VOICE_CAP = 40;
export const VOICE_CAP_LOW_POWER = 24;

/** The limiter every one-shot passes (a compressor set hard), so stacked moments never exceed the Frenzy's peak. */
export const LIMITER = {
  threshold: -12,
  knee: 6,
  ratio: 12,
  attackS: 0.002,
  releaseS: 0.12,
} as const;
/** The bus's own level: one-shots sit this far under full scale (the Frenzy peaks about 0.9). */
export const BUS_LEVEL = 0.8;

/** The ambience: peak level of each layer (linear, against the music's peak of about 1), all under -30 dBFS together. */
export const AMBIENCE = {
  masterGain: 0.09,
  wind: 0.55,
  birds: 0.5,
  bee: 0.3,
  crickets: 0.4,
  /** Birds chirp this far apart (s), at random. */
  birdGapS: [5, 11] as const,
  /** The bee passes this often (s). */
  beeGapS: [14, 26] as const,
  /** Crickets reach full after this many splashes in the world (the wave count's stand-in). */
  cricketsFullAtHits: 70,
  fadeInS: 2.5,
  /** While a big moment plays the bed drops to this share of itself, then comes back. */
  duckTo: 0.35,
  duckAttackS: 0.05,
  duckReleaseS: 0.9,
} as const;

/** Depth to sound: a bomb landing far (u 1) is softer, duller and wetter than a near one (u 0). */
export const DEPTH_MIX = {
  /** Gain of the dry hit at u 1 (1 at u 0). */
  farGain: 0.55,
  /** Low-pass cutoff (Hz): none to speak of near (open), this at u 1. */
  nearHz: 16000,
  farHz: 2600,
  /** A hit nearer than this is left alone (no filter, no tail). */
  dryBelow: 0.12,
  /** Wet (reverb tail) send at u 1; 0 below `dryBelow`. */
  farWet: 0.5,
  tailS: 0.55,
  /** The back line's splash (u at or past `BACK_FROM`): its gain, and the thump under it. */
  backFrom: 0.97,
  backGain: 1.3,
  thump: { hz0: 96, hz1: 36, lenS: 0.5, gain: 0.3 },
} as const;

/**
 * The re-voiced hits' own depth (`hits/hitSound.flag.ts`): since the near floor every creature stands in the far
 * half, so the mix above took up to 5 dB and the click (above 2.6 kHz) off nearly every hit. Still softer and
 * wetter far away, but a hit stays a hit.
 */
export const DEPTH_CLEAR = { farGain: 0.86, farHz: 7500, farWet: 0.3, backGain: 1.1 } as const;

/** The fence splat's thump, times the back line's own. */
export const FENCE_THUMP = 1.5;
/** The plop of water on an empty bush: its pitch sweep (Hz), length and level. */
export const PLOP = { hz0: 520, hz1: 170, lenS: 0.14, gain: 0.12 } as const;

/** The throw's whoosh by arc: pitch sweep (Hz), band width, and level; its length is the flight's. */
export const WHOOSH = {
  lob: { f0: 380, f1: 900, q: 1.1, gain: 0.09 },
  throw: { f0: 700, f1: 1700, q: 1.3, gain: 0.1 },
  zinger: { f0: 1500, f1: 3600, q: 1.8, gain: 0.11 },
  /** A stronger pull is a stronger whoosh: gain times (1 + this * power). */
  perPower: 0.4,
  /** Never shorter or longer than this (s). */
  minS: 0.12,
  maxS: 0.6,
} as const;

/** Each creature's own pop, layered over the material's hit; ids not named here have none. */
export type CreatureVoice = 'squeak' | 'balloon' | 'poof' | 'clonk';
export const CREATURE_VOICES: Readonly<Record<string, CreatureVoice>> = {
  rubber_duck: 'squeak',
  rubber_chicken: 'squeak',
  sock_puppet: 'squeak',
  balloons: 'balloon',
  balloon_dog: 'balloon',
  dust_bunny: 'poof',
  candyfloss: 'poof',
  gnome: 'clonk',
  watering_can: 'clonk',
  trophy: 'clonk',
  golden_trophy: 'clonk',
  tumble_dryer: 'clonk',
  dodgem: 'clonk',
};
/** Their levels (linear, on the bus): chosen so each peaks about the same as a material hit. */
export const CREATURE_LEVEL: Readonly<Record<CreatureVoice, number>> = {
  squeak: 0.1,
  balloon: 0.14,
  poof: 0.12,
  clonk: 0.14,
};

/** The big moments' trims (linear, times each stinger's own gain), so they sit level against each other. */
export const STINGER_TRIM = {
  boom: 0.9,
  firstPop: 1,
  rainbow: 0.85,
  lockFly: 1,
  lockStrain: 1,
  lockSpring: 0.85,
  jackpot: 0.8,
  landing: 0.8,
  firework: 1,
} as const;
/** How far the ambience ducks under each (a share kept: smaller is a deeper duck), and for how long. */
export const MOMENT_DUCK_MS = 1200;
