/**
 * What each kind of splash sounds like: the layers of `audio/hits/` each material is made of, where its
 * pop sits, how size and the chain move it. A creature's material is the music's own voice for it
 * (`music/voiceFor.ts`: soft, hard, treasure, air, sneak, heavy); the boss, a shield and a plain splash
 * have their own. Gains are against `HIT_LEVEL`; the splat (bright, so a phone carries it) leads and
 * the pop (the note) follows it.
 */

import type { HitVoiceId } from '../../../audio/hits/hitVoices.data';
import type { VoiceId } from '../music/music.data';

export type HitMaterial = VoiceId | 'plain' | 'shield' | 'boss-body' | 'boss-weak' | 'boss-muted';

/** One layer of a material: a voice, its gain, and (for an unpitched voice) its playback rate. */
export interface MaterialLayer {
  readonly voice: HitVoiceId;
  readonly gain: number;
  readonly rate?: number;
}

export interface MaterialSound {
  readonly layers: readonly MaterialLayer[];
  /** The pop climbs the chord's tones from the first at or above this MIDI note. */
  readonly popFloor: number;
}

const L = (voice: HitVoiceId, gain: number, rate?: number): MaterialLayer =>
  rate === undefined ? { voice, gain } : { voice, gain, rate };

export const HIT_MATERIALS: Readonly<Record<HitMaterial, MaterialSound>> = {
  soft: { layers: [L('splat', 1), L('pop', 0.6)], popFloor: 64 },
  hard: { layers: [L('tock', 0.85), L('splat', 0.5), L('pop', 0.5)], popFloor: 69 },
  treasure: { layers: [L('splat', 0.75), L('pop', 0.5), L('ting', 0.55)], popFloor: 72 },
  air: { layers: [L('splat', 0.7, 1.12), L('pop', 0.65)], popFloor: 74 },
  sneak: { layers: [L('splat', 0.9, 0.92), L('pop', 0.55)], popFloor: 60 },
  heavy: { layers: [L('splat', 0.9, 0.85), L('thump', 0.65), L('pop', 0.45)], popFloor: 57 },
  // A splash with no creature of its own (a rail spinner, a missile shot down).
  plain: { layers: [L('splat', 0.85), L('pop', 0.5)], popFloor: 67 },
  // A shield takes the splash: a clang and a little water.
  shield: { layers: [L('clang', 0.8), L('splat', 0.45)], popFloor: 67 },
  // The boss's body: a big drum and a knock; his weak point: the drum, the splat, a low pop and a ting.
  'boss-body': { layers: [L('thump', 0.6), L('tock', 0.7)], popFloor: 48 },
  'boss-weak': {
    layers: [L('thump', 0.7), L('splat', 0.8), L('pop', 0.5), L('ting', 0.55)],
    popFloor: 52,
  },
  // He cannot be hurt yet: a dull clang.
  'boss-muted': { layers: [L('clang', 0.65)], popFloor: 67 },
};

/** Big things sound lower and get a thump; small ones higher and brighter (px of the picture's longest side). */
export const HIT_SIZE = {
  bigPx: 200,
  bigShift: -5,
  bigThump: 0.5,
  bigSplatRate: 0.9,
  smallPx: 100,
  smallShift: 5,
  smallSplatRate: 1.1,
} as const;

/**
 * The chain: each link puts the pop one chord tone higher (up to `steps`, never above `popTop`), the
 * splat a little brighter and the whole hit a little louder (up to `maxLinks` links).
 */
export const HIT_CHAIN = {
  steps: 8,
  maxLinks: 8,
  gainPerLink: 0.035,
  ratePerLink: 0.02,
  popTop: 88,
} as const;

/** A splash that does not finish its target is this much of a finishing one. */
export const HIT_SOAK_GAIN = 0.8;

/** A bullseye adds a ting at this gain; a ting climbs the chord's tones from this MIDI note, at most `steps` of them, never above `top`. */
export const HIT_TING = { bullseye: 0.45, floor: 86, steps: 4, top: 103 } as const;

/**
 * A hit's layers, mixed, never peak above this (in layer gains; with `HIT_LEVEL` 0.5 and the master's 0.65
 * that is about 0.49 at the speakers, under the band's loudest): a long chain, a bullseye and the best
 * launcher together are scaled down to it, a plain hit is not touched.
 */
export const HIT_PEAK_CAP = 1.5;

/** Playback rates are kept inside these (an octave and a half down, a little over an octave up). */
export const HIT_RATE_MIN = 0.35;
export const HIT_RATE_MAX = 2.6;
