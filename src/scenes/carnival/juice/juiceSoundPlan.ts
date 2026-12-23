/**
 * What the chain's juice sounds like, as layers for `audio/hits/JuicePlayer` (pure, unit-tested): a bell
 * chime on each link from the second that climbs the chord sounding (one tone higher a link, a sparkle
 * an octave above from the fifth), a run up to the chord's root at the end of a chain, the whoosh and
 * thwump of a release scaled by the pull, and the whiff of a near miss.
 */

import type { JuiceLayer } from '../../../audio/hits/juiceSynth';
import { JUICE_RECIPES } from '../../../audio/hits/juiceVoices.data';
import { chainTone, rateFor } from '../hitsound/hitPlan';
import { HIT_RATE_MAX } from '../hitsound/hitPlan.data';
import { CHIME, RELEASE } from './juice.data';

const SEMITONES = 12;
const CHIME_REF = JUICE_RECIPES.chime.refMidi ?? 96;

/** C major's pitch classes, when no chord is sounding. */
const FALLBACK_CLASSES = [0, 4, 7];

/**
 * The chime's ladder: every pitch from `CHIME.floor` to `CHIME.top` of the chord's pitch classes (the
 * band reports its chord only up to C7, so the ladder is built from the classes, not the pitches).
 */
export function chimeLadder(chord: readonly number[]): number[] {
  const classes = chord.length > 0 ? chord.map((m) => m % SEMITONES) : FALLBACK_CLASSES;
  const out: number[] = [];
  for (let m = CHIME.floor; m <= CHIME.top && out.length < CHIME.steps; m++)
    if (classes.includes(m % SEMITONES)) out.push(m);
  return out.length > 0 ? out : [CHIME.floor];
}

const ladderOf = chimeLadder;

/** The MIDI note link `link` (2 or more) chimes: the ladder's first tone for the second link, one higher each link. */
export function chimeMidi(chord: readonly number[], link: number): number {
  return chainTone(ladderOf(chord), Math.max(1, link - 1));
}

/** The first note of pitch class `pc` strictly above `midi`. */
export function nextAbove(pc: number, midi: number): number {
  const want = ((pc % SEMITONES) + SEMITONES) % SEMITONES;
  let m = Math.floor(midi) + 1;
  while (((m % SEMITONES) + SEMITONES) % SEMITONES !== want) m++;
  return m;
}

/**
 * The notes of the run that ends a chain of `links`: chord tones climbing from near where the chain's
 * chime got to, landing on the octave of the run's first note (three notes; four when the chain
 * reached its cap). An octave home is the resolution; every note is a tone of the chord sounding.
 */
export function flourishMidi(chord: readonly number[], links: number, capped: boolean): number[] {
  const ladder = ladderOf(chord);
  const climb = capped ? 3 : 2;
  const start = Math.max(0, Math.min(links - 2, ladder.length - climb));
  const notes: number[] = [];
  for (let i = 0; i < climb; i++) {
    const m = ladder[Math.min(ladder.length - 1, start + i)] ?? CHIME.floor;
    const prev = notes[notes.length - 1];
    notes.push(prev !== undefined && m <= prev ? prev + 2 : m);
  }
  const first = notes[0] ?? CHIME.floor;
  const last = notes[notes.length - 1] ?? CHIME.floor;
  notes.push(nextAbove(first % SEMITONES, last));
  return notes;
}

const chimeRate = (midi: number): number => rateFor(midi, CHIME_REF);

/** The chime over link `link` (none for the first). `low` (a slow phone) leaves the sparkle out. */
export function chimeLayers(chord: readonly number[], link: number, low: boolean): JuiceLayer[] {
  if (link < 2) return [];
  const midi = chimeMidi(chord, link);
  const gain = Math.min(CHIME.gainMax, CHIME.gain + CHIME.gainPerLink * (link - 2));
  const out: JuiceLayer[] = [{ voice: 'chime', rate: chimeRate(midi), gain, delayS: 0 }];
  // The sparkle an octave above, or below when above would leave the voice's range (still the chord's tone).
  const up = midi + SEMITONES;
  const sparkle = rateFor(up, CHIME_REF) < HIT_RATE_MAX ? up : midi - SEMITONES;
  if (!low && link >= CHIME.sparkleFrom)
    out.push({
      voice: 'chime',
      rate: chimeRate(sparkle),
      gain: gain * CHIME.sparkleShare,
      delayS: 0.012,
    });
  return out;
}

/** The run that ends a chain of `links` (none under `CHIME.flourishFrom`). */
export function flourishLayers(
  chord: readonly number[],
  links: number,
  capped: boolean,
): JuiceLayer[] {
  if (links < CHIME.flourishFrom) return [];
  const notes = flourishMidi(chord, links, capped);
  return notes.map((m, i) => ({
    voice: 'chime' as const,
    rate: chimeRate(m),
    gain: i === notes.length - 1 ? CHIME.flourishLastGain : CHIME.flourishGain,
    delayS: i * CHIME.flourishGapS,
  }));
}

/** The release of a throw with pull `power` (0 to 1): a whoosh that is louder and brighter with the pull, and a thwump past a light tap. */
export function releaseLayers(power: number): JuiceLayer[] {
  const p = Math.max(0, Math.min(1, power));
  const out: JuiceLayer[] = [
    {
      voice: 'whoosh',
      rate: RELEASE.whooshRate + RELEASE.whooshRatePerPower * p,
      gain: RELEASE.whooshGain + RELEASE.whooshGainPerPower * p,
      delayS: 0,
    },
  ];
  if (p >= RELEASE.thwumpFrom)
    out.push({
      voice: 'thwump',
      rate: 1,
      gain: RELEASE.thwumpGain + RELEASE.thwumpGainPerPower * p,
      delayS: 0,
    });
  return out;
}

/** The soft whiff of a near miss. */
export function whiffLayers(): JuiceLayer[] {
  return [{ voice: 'whiff', rate: CHIME.whiffRate, gain: CHIME.whiffGain, delayS: 0 }];
}
