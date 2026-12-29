/** The Garden's living soundscape as pure rules (unit-tested): what to switch off, bird phrases that do not repeat, pitch by pull, the chain's climb, a creature's voice, the ducking curve. */

import {
  BIRDS,
  CHAIN,
  BED_UNDER_BAND,
  CHARGE,
  CREAK,
  GARDENAUDIO_ON,
  GARDENAUDIO_PARAM,
  GARDENOFF_PARAM,
  KEY,
  LAYERS,
  SNAP,
  VOCAL,
  type GardenLayer,
} from './ambience.data';

export type Rand = () => number;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const between = (r: readonly [number, number], k: number): number => lerp(r[0], r[1], clamp01(k));
export const midiHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** `?gardenaudio=0` (test-link builds read it; the caller passes the search) turns all of it off. */
export const gardenAudioSwitchedOff = (search: string): boolean =>
  new RegExp(`[?&]${GARDENAUDIO_PARAM}=0(&|$)`).test(search);

/** Whether a layer is built: its data switch, the whole kill switch, and `?gardenoff=` names. */
export function layerOn(layer: GardenLayer, search = ''): boolean {
  if (!GARDENAUDIO_ON || !LAYERS[layer] || gardenAudioSwitchedOff(search)) return false;
  const m = new RegExp(`[?&]${GARDENOFF_PARAM}=([^&]*)`).exec(search);
  return !(m?.[1] ?? '').split(',').includes(layer);
}

export type BirdKind = 'robin' | 'wren' | 'dove' | 'finch';
export interface BirdNote {
  readonly at: number;
  readonly hz0: number;
  readonly hz1: number;
  readonly lenS: number;
  readonly gain: number;
}
export interface BirdPhrase {
  readonly kind: BirdKind;
  readonly pan: number;
  readonly notes: readonly BirdNote[];
}

const KINDS: readonly BirdKind[] = ['robin', 'wren', 'dove', 'finch'];

/** The next bird phrase: never the same kind twice running, its pitch and rhythm drawn fresh each time. */
export function birdPhrase(rand: Rand, last: BirdKind | null): BirdPhrase {
  const pool = KINDS.filter((k) => k !== last);
  const kind = pool[Math.floor(rand() * pool.length)] ?? 'robin';
  const pan = rand() * 1.6 - 0.8;
  const notes: BirdNote[] = [];
  if (kind === 'robin') {
    const n = 3 + Math.floor(rand() * 3);
    let hz = 2400 + rand() * 900;
    let at = 0;
    for (let i = 0; i < n; i++) {
      const up = rand() < 0.5;
      const to = hz * (up ? 1.25 : 0.8);
      notes.push({ at, hz0: hz, hz1: to, lenS: 0.09 + rand() * 0.05, gain: 0.8 });
      at += 0.12 + rand() * 0.1;
      hz = to * (0.95 + rand() * 0.1);
    }
  } else if (kind === 'wren') {
    const n = 8 + Math.floor(rand() * 8);
    const base = 3600 + rand() * 900;
    for (let i = 0; i < n; i++)
      notes.push({ at: i * 0.045, hz0: base, hz1: base * 1.08, lenS: 0.03, gain: 0.5 - i * 0.015 });
  } else if (kind === 'dove') {
    const base = 480 + rand() * 120;
    for (let i = 0; i < 3; i++)
      notes.push({
        at: i * 0.34,
        hz0: base * (i === 2 ? 0.9 : 1),
        hz1: base * 0.85,
        lenS: 0.26,
        gain: 0.7,
      });
  } else {
    const a = 3000 + rand() * 600;
    const reps = 1 + Math.floor(rand() * 2);
    for (let i = 0; i < reps; i++) {
      notes.push({ at: i * 0.3, hz0: a, hz1: a * 1.5, lenS: 0.07, gain: 0.7 });
      notes.push({ at: i * 0.3 + 0.1, hz0: a * 1.4, hz1: a * 1.1, lenS: 0.09, gain: 0.6 });
    }
  }
  return { kind, pan, notes };
}

/** The wait before the next bird: stretched when the player has been splashing a lot (birds duck under action). */
export function birdGapS(rand: Rand, recentHits: number): number {
  const busy = clamp01(recentHits / BIRDS.fullBusyHits);
  return between(BIRDS.gapS, rand()) * lerp(1, BIRDS.busyGapMul, busy);
}

/** A random wait within bounds. */
export const waitBetween = (bounds: readonly [number, number], rand: Rand): number =>
  between(bounds, rand());

/** The sling's creak at pull `level` (0 to 1): the band, tone, level and stick-slip rate. Silent under `minLevel`. */
export function creakFor(level: number): {
  noiseHz: number;
  toneHz: number;
  gain: number;
  slipHz: number;
} {
  const l = clamp01(level);
  if (l < CREAK.minLevel)
    return { noiseHz: CREAK.noiseHz[0], toneHz: CREAK.toneHz[0], gain: 0, slipHz: CREAK.slipHz[0] };
  const k = Math.pow(l, 1.2);
  return {
    noiseHz: between(CREAK.noiseHz, k),
    toneHz: between(CREAK.toneHz, k),
    gain: CREAK.gain * (0.35 + 0.65 * l),
    slipHz: between(CREAK.slipHz, k),
  };
}

/** The snap on releasing a pull of `level`: pitch sweep and gain, null when it was only a nudge. */
export function snapFor(level: number): { hz0: number; hz1: number; gain: number } | null {
  const l = clamp01(level);
  if (l < SNAP.minPull) return null;
  return {
    hz0: between(SNAP.hz0, l),
    hz1: between(SNAP.hz1, l),
    gain: SNAP.gain * (0.5 + 0.5 * l),
  };
}

/** The charge hum for a held-full share (0 to 1): pitch, shimmer and level; silent at 0. */
export function chargeFor(share: number): { hz: number; shimmerHz: number; gain: number } {
  const s = clamp01(share);
  return {
    hz: between(CHARGE.hz, s),
    shimmerHz: between(CHARGE.shimmerHz, s),
    gain: s <= 0 ? 0 : CHARGE.gain * (0.3 + 0.7 * s),
  };
}

/** The chain pip's note (Hz) for link `chain` (1 first): climbs the key's scale, then up an octave and loops. None under `CHAIN.minChain`. */
export function chainPipHz(chain: number): number | null {
  if (chain < CHAIN.minChain) return null;
  const i = chain - CHAIN.minChain;
  const n = KEY.scale.length;
  const octave = Math.floor(i / n);
  return midiHz((KEY.scale[i % n] ?? 67) + Math.min(octave, 1) * 12);
}

export type VocalKind = 'giggle' | 'boing' | 'hoot' | 'squeal';
const VOCALS: readonly VocalKind[] = ['giggle', 'boing', 'hoot', 'squeal'];

/** A stable hash of a creature id. */
export function idHash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A creature's small voice: always the same for the same id, spread across the four kinds and a pitch. */
export function vocalFor(id: string): { kind: VocalKind; pitch: number } {
  const h = idHash(id);
  return {
    kind: VOCALS[h % VOCALS.length] ?? 'giggle',
    pitch: between(VOCAL.pitchSpread, ((h >>> 8) % 1000) / 1000),
  };
}

/** The extras' duck at `sinceS` seconds after a big moment (1 clear, `to` at the deepest): fast attack, slow release over `releaseS`. */
export function duckCurve(
  sinceS: number,
  to: number,
  attackS: number,
  holdS: number,
  releaseS: number,
): number {
  if (sinceS < 0) return 1;
  if (sinceS < attackS) return lerp(1, to, sinceS / attackS);
  if (sinceS < attackS + holdS) return to;
  return lerp(to, 1, clamp01((sinceS - attackS - holdS) / releaseS));
}

/** How much of the bed's air stays when the band is `share` full (0 empty to 1 whole): all of it at first, a third when the band is whole. */
export const bandFade = (share: number): number => 1 - (1 - BED_UNDER_BAND) * clamp01(share);
