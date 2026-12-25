/**
 * THE BAND FIGHTS WITH YOU (owner, 2026-12-25: "There has to be a compelling reason to free these band
 * members, and you should benefit from having them by your side"). Up to three freed singers, the
 * LINE-UP chosen on the Band screen, stand beside Granny in play: each tosses a water drop at a creature
 * on the beat, plays its instrument as it throws, and gives one passive PERK by its instrument's family.
 * Every number lives here. `BANDPOWER_ON = false` takes the stage, the helpers, the perks and the line-up
 * slots away (the Band screen goes back to opening a big card on a tap).
 */

import type { InstrumentIconId } from '../../../audio/orchestra/icons';
import type { InstrumentId } from '../../../audio/orchestra/score.types';

export const BANDPOWER_ON = true;

/**
 * The musicians standing beside the launcher and tossing drops by themselves: OFF (the owner, 2026-12-25:
 * "facing the wrong direction, not obviously firing... takes away from the role of the actual player").
 * The line-up now gives its perks and fires the Encore (`encore/`); true puts the stage helpers back.
 */
export const BANDPOWER_STAGE_ON = false;

/** The five families a perk comes from. */
export type PerkFamily = 'percussion' | 'brass' | 'strings' | 'woodwind' | 'keys';

/** The line-up's size, and how many stand on stage in the light mode (a slow phone). */
export const LINEUP_SIZE = 3;
export const LIGHT_STAGE_SIZE = 2;

/**
 * The family of each instrument a singer holds (`band.data.ts` BAND_INSTRUMENT). The journey's first five
 * places give one of each (flute, saxophone, electric guitar, glockenspiel, cymbal), so the choice of a
 * line-up matters from the sixth singer on.
 */
export const FAMILY_OF: Readonly<Partial<Record<InstrumentIconId, PerkFamily>>> = {
  flute: 'woodwind',
  tin_whistle: 'woodwind',
  accordion: 'woodwind',
  clarinet: 'woodwind',
  saxophone: 'brass',
  ships_bell: 'brass',
  trumpet: 'brass',
  trombone: 'brass',
  french_horn: 'brass',
  tuba: 'brass',
  electric_guitar: 'strings',
  acoustic_guitar: 'strings',
  double_bass: 'strings',
  banjo: 'strings',
  violin: 'strings',
  cello: 'strings',
  harp: 'strings',
  cymbal: 'percussion',
  marimba: 'percussion',
  bass_drum: 'percussion',
  snare_drum: 'percussion',
  congas: 'percussion',
  maracas: 'percussion',
  glockenspiel: 'keys',
  keytar: 'keys',
  vibraphone: 'keys',
  theremin: 'keys',
  robot_singer: 'keys',
};

/** Each family's one perk, modest on purpose (they are helpers): applied once, however many share a family. */
export const PERK = {
  /** Percussion: a chain splash reaches this much further. */
  chainReach: 0.2,
  /** Brass: a pulled throw that knocks the boss's shield aside keeps it aside this much longer, ms. */
  shieldOpenMs: 400,
  /** Strings: the slow-mo after a PERFECT lasts this much longer (a share). */
  slowMo: 0.5,
  /** Woodwind: a heart comes back after this long without losing one, ms (never past the most hearts). */
  regenMs: 25_000,
  /** Keys: every coin paid is worth this much more. */
  pay: 0.15,
} as const;

/** The short number each perk shows beside its icon (no words). */
export const PERK_LABEL: Readonly<Record<PerkFamily, string>> = {
  percussion: '+20%',
  brass: '+0.4s',
  strings: '+50%',
  woodwind: '25s',
  keys: '+15%',
};

/** The helpers' throwing: each musician every `everyMs` (on a beat), never two drops closer than `gapMs`. */
export const HELPER = {
  everyMs: 1500,
  /** The band's total: at most one drop this often, whatever the line-up (so at most ~1.1 pops a second). */
  gapMs: 900,
  /** A drop's flight, ms, and how high its arc rises over the straight line, px. */
  flightMs: 460,
  arcPx: 110,
  /** A helper's pop pays this share of a pop's coins (and it never counts as Granny's own shot). */
  payShare: 0.5,
  /** The impact's size against a bomb's (smaller splash, smaller hit-stop). */
  impact: 0.55,
  /** The first drop waits this long after the world starts, ms. */
  firstMs: 2600,
  /** A creature is only aimed at while it is this far inside the screen's edge, px. */
  insetPx: 30,
} as const;

/** The musicians on stage beside the launcher, logical px. */
export const STAGE = {
  portrait: { height: 140, gap: 92, side: 56, feetFromBottom: 84, iconPx: 26 },
  landscape: { height: 96, gap: 78, side: 48, feetFromBottom: 34, iconPx: 20 },
  /** How far left of the view's centre the nearest musician stands (the launcher's half width and air). */
  launcherClear: { portrait: 196, landscape: 130 },
  /** The bob on the beat, px; the hop as a drop leaves, px. */
  bobPx: 5,
  tossHopPx: 12,
  /** A musician who has just joined the line-up jumps in from below over this long, ms, after `joinDelayMs`. */
  joinMs: 620,
  joinDelayMs: 900,
  depth: 38,
} as const;

/** The note a musician plays as it throws: the instrument (recorded orchestra or synthesised, no download) and whether it is pitched. */
export const TOSS_NOTE: Readonly<
  Partial<Record<InstrumentIconId, { id: InstrumentId; pitched: boolean }>>
> = {
  flute: { id: 'flute_stac', pitched: true },
  saxophone: { id: 'clarinet_stac', pitched: true },
  electric_guitar: { id: 'syn_pluck', pitched: true },
  glockenspiel: { id: 'glock', pitched: true },
  cymbal: { id: 'triangle', pitched: false },
  keytar: { id: 'syn_lead_square', pitched: true },
  double_bass: { id: 'bass_pizz', pitched: true },
  marimba: { id: 'marimba', pitched: true },
  bass_drum: { id: 'bass_drum', pitched: false },
  snare_drum: { id: 'snare', pitched: false },
  banjo: { id: 'syn_banjo', pitched: true },
  acoustic_guitar: { id: 'harp', pitched: true },
  congas: { id: 'syn_tom', pitched: false },
  vibraphone: { id: 'syn_bell_fm', pitched: true },
  maracas: { id: 'shaker', pitched: false },
  violin: { id: 'violin_pizz', pitched: true },
  ships_bell: { id: 'syn_bell_fm', pitched: true },
  tin_whistle: { id: 'syn_whistle', pitched: true },
  theremin: { id: 'syn_theremin', pitched: true },
  accordion: { id: 'syn_accordion', pitched: true },
  robot_singer: { id: 'syn_robot', pitched: true },
};

/** How loud a toss note is (under Granny's own splashes). */
export const TOSS_NOTE_GAIN = 0.2;
