/**
 * The re-voiced hits' plan (pure, unit-tested; docs/COMBAT_FEEL_2026-12-30.md, WP-C2): the layers of
 * `smackPlan.data.ts` for a splash, the pop and the ting tuned as `hitPlan.ts` tunes them, the kill's burst a
 * semitone higher for each link, and the whole mix set to its material's level, so a kill is always the louder.
 */

import { audioBus } from '../../../audio/AudioBus';
import { HIT_RECIPES, type HitVoiceId } from '../../../audio/hits/hitVoices.data';
import type { HitLayer } from '../../../audio/hits/HitVoicePlayer';
import { hitSoundOn } from '../../../audio/hits/hitSound.flag';
import {
  chainTone,
  inRegister,
  mixedPeak,
  PEAK_RATE,
  planHit,
  rateFor,
  sizeShiftOf,
  toneLadder,
  type HitAsk,
} from './hitPlan';
import {
  HIT_CHAIN,
  HIT_MATERIALS,
  HIT_RATE_MAX,
  HIT_RATE_MIN,
  HIT_SIZE,
  HIT_TING,
  type MaterialLayer,
} from './hitPlan.data';
import {
  SMACK_CHAIN,
  SMACK_JITTER,
  SMACK_MATERIALS,
  SMACK_PEAK_MAX,
  SMACK_POWER,
  SMACK_SIZE,
} from './smackPlan.data';

const REF_MIDI = 72;
const clampRate = (r: number): number => Math.min(HIT_RATE_MAX, Math.max(HIT_RATE_MIN, r));

/** The pop's or the ting's note: the tune's own when the band gave one, else the chord's, a tone higher a link. */
function noteOf(ask: HitAsk, floor: number, steps: number, top: number): number {
  return ask.note === undefined
    ? chainTone(toneLadder(ask.chord, floor, steps, top), ask.chain)
    : inRegister(ask.note, floor, top);
}

/**
 * The layers of one splash; `jitter` (-1 to 1) moves the water's own pitch a little; `sampleRate` is the one the
 * voices are played at (their noise is drawn anew at each, and peaks elsewhere).
 */
export function planSmack(ask: HitAsk, jitter = 0, sampleRate = PEAK_RATE): HitLayer[] {
  const sound = SMACK_MATERIALS[ask.material];
  const links = Math.max(0, Math.min(SMACK_CHAIN.links, Math.floor(ask.chain) - 1));
  const size =
    ask.size >= HIT_SIZE.bigPx
      ? SMACK_SIZE.big
      : ask.size <= HIT_SIZE.smallPx
        ? SMACK_SIZE.small
        : 1;
  const climb = 2 ** ((SMACK_CHAIN.semisPerLink * links) / 12);
  const popMidi = noteOf(
    ask,
    HIT_MATERIALS[ask.material].popFloor + sizeShiftOf(ask.size),
    HIT_CHAIN.steps,
    HIT_CHAIN.popTop,
  );
  const tingMidi = noteOf(ask, HIT_TING.floor, HIT_TING.steps, HIT_TING.top);
  const rateOf = (l: MaterialLayer): number => {
    const ref = HIT_RECIPES[l.voice].refMidi ?? REF_MIDI;
    const own = l.rate ?? 1;
    if (l.voice === 'pop') return rateFor(popMidi, ref);
    if (l.voice === 'ting') return rateFor(tingMidi, ref);
    if (l.voice === 'wet') return clampRate(own * (1 + SMACK_JITTER * jitter));
    if (l.voice === 'burst') return clampRate(own * size * climb);
    if (l.voice === 'smack') return clampRate(own * size);
    return clampRate(own);
  };
  const parts = [...sound.hit, ...(ask.final ? sound.kill : [])];
  const has = (v: HitVoiceId): boolean => parts.some((l) => l.voice === v);
  if (ask.final && sound.kill.length > 0 && ask.size >= HIT_SIZE.bigPx && !has('drum'))
    parts.push({ voice: 'drum', gain: HIT_SIZE.bigThump });
  if (ask.bullseye && !has('ting')) parts.push({ voice: 'ting', gain: HIT_TING.bullseye });
  const layers = parts.map((l) => ({
    voice: l.voice,
    gain: l.gain,
    rate: rateOf(l),
    delayS: 0,
  }));
  const power = Math.max(0, Math.min(1, ask.power ?? 0));
  const level =
    (ask.final ? sound.killLevel : sound.level) *
    (1 + SMACK_CHAIN.gainPerLink * links + SMACK_POWER * power);
  return levelTo(layers, Math.min(SMACK_PEAK_MAX, level), sampleRate);
}

/** The layers scaled together so that, mixed, they peak at `peak`. */
export function levelTo(
  layers: readonly HitLayer[],
  peak: number,
  sampleRate = PEAK_RATE,
): HitLayer[] {
  const now = mixedPeak(layers, sampleRate);
  const k = now > 0 ? peak / now : 1;
  return layers.map((l) => ({ ...l, gain: l.gain * k }));
}

/** A splash's layers as the game plays them now: re-voiced, or as they were with the switch off. */
export function layersFor(ask: HitAsk): HitLayer[] {
  return hitSoundOn()
    ? planSmack(ask, Math.random() * 2 - 1, audioBus.context?.sampleRate)
    : planHit(ask);
}
