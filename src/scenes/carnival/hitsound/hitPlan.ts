/**
 * The sound of one splash, as layers for `audio/hits/HitVoicePlayer` (pure, unit-tested): its material's
 * voices, the pop and the ting on the note of the tune the splash plays (`note`, when the band gave one: one
 * hit, one note), else tuned to the chord sounding and a tone higher for each link of the chain, big things
 * lower with a thump, small ones higher, a bullseye with a ting, a splash that does not finish its target a
 * little softer, and a stronger launcher a bigger splash (`power`).
 */

import { mixLayers, peakOf, voiceSamples } from '../../../audio/hits/hitSynth';
import { HIT_RECIPES, HIT_VOICE_IDS, type HitVoiceId } from '../../../audio/hits/hitVoices.data';
import type { HitLayer } from '../../../audio/hits/HitVoicePlayer';
import {
  HIT_CHAIN,
  HIT_PEAK_CAP,
  HIT_MATERIALS,
  HIT_RATE_MAX,
  HIT_RATE_MIN,
  HIT_SIZE,
  HIT_SOAK_GAIN,
  HIT_TING,
  type HitMaterial,
} from './hitPlan.data';

/** What the plan needs to know about a splash. */
export interface HitAsk {
  readonly material: HitMaterial;
  /** The longest side of the thing hit, px. */
  readonly size: number;
  /** The hit's link in the chain (1 for a lone hit). */
  readonly chain: number;
  /** It finishes its target (a one-hit target always). */
  readonly final: boolean;
  readonly bullseye: boolean;
  /** Every MIDI pitch of the chord sounding now, low to high (empty with no band: C major's). */
  readonly chord: readonly number[];
  /** The launcher's weight, 0 (the first) to 1 (the best): a little louder and heavier (`launcherPower`). */
  readonly power?: number;
  /** The MIDI note of the tune this splash plays: the pop and the ting sound its pitch, each in its own register. */
  readonly note?: number;
}

const FALLBACK_CLASSES = [0, 4, 7];
const SEMITONES = 12;
const clampRate = (r: number): number => Math.min(HIT_RATE_MAX, Math.max(HIT_RATE_MIN, r));
/** The cap reads the voices drawn at this rate, over a hit's first this-many seconds (where every voice peaks). */
export const PEAK_RATE = 48000;
const PEAK_SPAN_S = 0.12;
/** A stronger launcher: up to this much louder, and from this power on a thump under every splash. */
const POWER_GAIN = 0.25;
const POWER_THUMP_FROM = 0.5;
const POWER_THUMP_GAIN = 0.35;

/** The chord's tones from `floor` up to `top` (C major's when no chord is sounding), at most `steps`. */
export function toneLadder(
  chord: readonly number[],
  floor: number,
  steps: number,
  top: number,
): number[] {
  const pool =
    chord.length > 0
      ? chord
      : Array.from({ length: 61 }, (_, i) => 36 + i).filter((m) =>
          FALLBACK_CLASSES.includes(m % SEMITONES),
        );
  const up = pool.filter((m) => m >= floor && m <= top).slice(0, steps);
  if (up.length > 0) return up;
  const under = pool.filter((m) => m <= top);
  return [under[under.length - 1] ?? Math.min(floor, top)];
}

/** The tone `chain - 1` rungs up the ladder (held at its top). */
export function chainTone(ladder: readonly number[], chain: number): number {
  const step = Math.max(0, Math.min(ladder.length - 1, Math.floor(chain) - 1));
  return ladder[step] ?? ladder[0] ?? 72;
}

/** The size's shift of the pop, semitones: big things lower, small ones higher. */
export function sizeShiftOf(size: number): number {
  if (size >= HIT_SIZE.bigPx) return HIT_SIZE.bigShift;
  if (size <= HIT_SIZE.smallPx) return HIT_SIZE.smallShift;
  return 0;
}

/** `note`'s pitch class in the octave at or above `floor`, an octave lower when that would be above `top`. */
export function inRegister(note: number, floor: number, top: number): number {
  const m = floor + ((((note - floor) % SEMITONES) + SEMITONES) % SEMITONES);
  return m > top ? m - SEMITONES : m;
}

/** The playback rate that takes a pitched voice drawn at `refMidi` to `midi`. */
export function rateFor(midi: number, refMidi: number): number {
  return clampRate(2 ** ((midi - refMidi) / SEMITONES));
}

/** The layers of one splash. */
export function planHit(ask: HitAsk): HitLayer[] {
  const sound = HIT_MATERIALS[ask.material];
  const power = Math.max(0, Math.min(1, ask.power ?? 0));
  const links = Math.max(0, Math.min(HIT_CHAIN.maxLinks, Math.floor(ask.chain) - 1));
  const gainScale =
    (1 + HIT_CHAIN.gainPerLink * links) *
    (ask.final ? 1 : HIT_SOAK_GAIN) *
    (1 + POWER_GAIN * power);
  const big = ask.size >= HIT_SIZE.bigPx;
  const small = ask.size <= HIT_SIZE.smallPx;
  const brighten =
    (1 + HIT_CHAIN.ratePerLink * links) *
    (big ? HIT_SIZE.bigSplatRate : small ? HIT_SIZE.smallSplatRate : 1);
  const popFloor = sound.popFloor + sizeShiftOf(ask.size);
  const popMidi =
    ask.note === undefined
      ? chainTone(toneLadder(ask.chord, popFloor, HIT_CHAIN.steps, HIT_CHAIN.popTop), ask.chain)
      : inRegister(ask.note, popFloor, HIT_CHAIN.popTop);
  const tingMidi =
    ask.note === undefined
      ? chainTone(toneLadder(ask.chord, HIT_TING.floor, HIT_TING.steps, HIT_TING.top), ask.chain)
      : inRegister(ask.note, HIT_TING.floor, HIT_TING.top);
  const pitch = (voice: 'pop' | 'ting'): number =>
    rateFor(voice === 'pop' ? popMidi : tingMidi, HIT_RECIPES[voice].refMidi ?? SEMITONES * 6);
  const layers: HitLayer[] = sound.layers.map((l) => ({
    voice: l.voice,
    gain: l.gain * gainScale,
    delayS: 0,
    rate:
      l.voice === 'pop' || l.voice === 'ting'
        ? pitch(l.voice)
        : clampRate((l.rate ?? 1) * (l.voice === 'thump' ? 1 : brighten)),
  }));
  const has = (voice: string): boolean => layers.some((l) => l.voice === voice);
  const thump = big ? HIT_SIZE.bigThump : power >= POWER_THUMP_FROM ? POWER_THUMP_GAIN * power : 0;
  if (thump > 0 && !has('thump'))
    layers.push({ voice: 'thump', gain: thump * gainScale, delayS: 0, rate: 1 });
  if (ask.bullseye && !has('ting'))
    layers.push({
      voice: 'ting',
      gain: HIT_TING.bullseye * gainScale,
      delayS: 0,
      rate: pitch('ting'),
    });
  return capPeak(layers, HIT_PEAK_CAP);
}

/** The voices as the cap reads them, drawn once a sample rate (a few ms; the warm-up asks for them before the first hit). */
const voices = new Map<number, Readonly<Record<HitVoiceId, Float32Array>>>();
export function capVoices(rate = PEAK_RATE): Readonly<Record<HitVoiceId, Float32Array>> {
  let v = voices.get(rate);
  if (!v) {
    v = Object.fromEntries(HIT_VOICE_IDS.map((id) => [id, voiceSamples(id, rate)])) as Record<
      HitVoiceId,
      Float32Array
    >;
    voices.set(rate, v);
  }
  return v;
}

/** The loudest sample of a hit's layers mixed (read over its first moments, where they all peak), as drawn at `rate`. */
export function mixedPeak(layers: readonly HitLayer[], rate = PEAK_RATE): number {
  const v = capVoices(rate);
  return peakOf(
    mixLayers(
      layers.map((l) => ({ samples: v[l.voice], rate: l.rate, gain: l.gain, delayS: l.delayS })),
      rate,
      PEAK_SPAN_S,
    ),
  );
}

/** The layers scaled down together, when they must be, so that mixed they never peak above `cap` (in layer gains). */
export function capPeak(layers: readonly HitLayer[], cap: number): HitLayer[] {
  const peak = mixedPeak(layers);
  const k = peak > cap ? cap / peak : 1;
  return layers.map((l) => ({ ...l, gain: l.gain * k }));
}
