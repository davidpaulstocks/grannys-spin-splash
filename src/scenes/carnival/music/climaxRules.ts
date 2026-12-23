/**
 * The climax's rules (pure, unit-tested; docs/CARNIVAL_ORCHESTRA_STRATEGY.md 5.4): when the closing chord
 * lands after the cage bursts, which notes of Granny's theme the freed singer plays to carry the tune
 * home onto it, how the cage's heartbeat quickens, and the roll-call of the singers already freed, a run
 * up the home chord that ends on the new one. Everything is in the band's own key, so nothing can clash.
 */

import { soloNotes, themeSteps, type SoloNote } from '../../../audio/orchestra/guestSolo';
import { chordIntervals, pitchClass, tonicChord, type Mode } from '../../../audio/orchestra/theory';
import { CLIMAX } from './music.data';

const SEMITONES = 12;
/** The home note the singer lands on: the tonic an octave up (where the theme turns home). */
const HOME: Omit<SoloNote, 'step' | 'steps'> = { degree: 1, octave: 1 };

/**
 * The beat step the closing chord lands on: the first beat after `afterMs` when it comes within
 * `CLIMAX.cadenceLateMs` of it, else the beat before (so the chord is down before the win moment's stamp,
 * where the roll-call runs over its ring, even in a slow world); never sooner than `minBeats` after the burst.
 */
export function cadenceStep(
  burstStep: number,
  afterMs: number,
  stepSeconds: number,
  stepsPerBeat: number,
  minBeats: number = CLIMAX.minTuttiBeats,
): number {
  const target = burstStep + afterMs / 1000 / stepSeconds;
  const latest = burstStep + (afterMs + CLIMAX.cadenceLateMs) / 1000 / stepSeconds;
  const up = Math.ceil(target / stepsPerBeat) * stepsPerBeat;
  const pick = up <= latest ? up : Math.floor(target / stepsPerBeat) * stepsPerBeat;
  const earliest = Math.ceil((burstStep + minBeats * stepsPerBeat) / stepsPerBeat) * stepsPerBeat;
  return Math.max(pick, earliest);
}

/**
 * The singer's homecoming: the theme's notes that fit between `startStep` and the cadence, taken from the
 * end of the theme and moved so it ends on the cadence, then the home note on the cadence, held `holdSteps`.
 */
export function homecoming(
  stepsPerBar: number,
  startStep: number,
  cadence: number,
  holdSteps: number,
): SoloNote[] {
  const span = themeSteps(stepsPerBar);
  const length = Math.min(span, Math.max(0, cadence - startStep));
  const shift = cadence - span;
  const tail = soloNotes(stepsPerBar)
    .filter((n) => n.step >= span - length)
    .map((n) => ({ ...n, step: n.step + shift }));
  return [...tail, { ...HOME, step: cadence, steps: holdSteps }];
}

/** The `index`-th note of the theme (it wraps), for the cage's cracks and pleas. */
export function themeNote(stepsPerBar: number, index: number): SoloNote {
  const notes = soloNotes(stepsPerBar);
  return (
    notes[((index % notes.length) + notes.length) % notes.length] ?? { ...HOME, step: 0, steps: 1 }
  );
}

/** How many steps apart the cage's heartbeats are at this urgency (0 calm to 1 racing): two beats, one, half. */
export function heartGrid(urgency: number, stepsPerBeat: number): number {
  const ladder = CLIMAX.heartBeats;
  const rung = Math.min(ladder.length - 1, Math.floor(Math.max(0, urgency) * ladder.length));
  return Math.max(1, Math.round((ladder[rung] ?? 1) * stepsPerBeat));
}

/** What the roll-call needs of a singer. */
export interface RollVoice {
  readonly floor: number;
  readonly pitched: boolean;
}

/** The order of the roll-call: the singers already freed in journey order, then the new one. */
export function rollCallOrder(freed: readonly number[], newIndex: number): number[] {
  const before = [...new Set(freed)].filter((i) => i !== newIndex).sort((a, b) => a - b);
  return [...before, newIndex];
}

/** The tones of the home chord climbing from the lowest tonic at or above `floor`: root, third, fifth, root, ... */
function homeRun(tonic: string, mode: Mode, floor: number, count: number): number[] {
  const intervals = chordIntervals(tonicChord(tonic, mode)).slice(0, 3);
  const pc = pitchClass(tonic);
  const root = floor + ((((pc - floor) % SEMITONES) + SEMITONES) % SEMITONES);
  return Array.from(
    { length: count },
    (_, k) => root + SEMITONES * Math.floor(k / 3) + (intervals[k % 3] ?? 0),
  );
}

/** Moves `midi` by octaves into a voice's own range (a little below its floor to two and a half octaves above). */
export function intoRange(midi: number, floor: number): number {
  let out = midi;
  while (out > floor + 29) out -= SEMITONES;
  while (out < floor - 7) out += SEMITONES;
  return out;
}

/**
 * Each voice's note: a run up the home chord over two octaves, the last voice (the new singer) on the top
 * tonic, a short run being the top of it; each note moved by octaves into its voice's own range. An
 * unpitched voice (a drum, a shaker) gets 0: it plays its hit.
 */
export function rollCallPitches(
  voices: readonly RollVoice[],
  tonic: string,
  mode: Mode,
  floor: number = CLIMAX.rollCall.startFloor,
): number[] {
  const run = homeRun(tonic, mode, floor, 7);
  const n = voices.length;
  return voices.map((voice, i) => {
    if (!voice.pitched) return 0;
    const k = n > 7 ? Math.round((i * 6) / (n - 1)) : 7 - n + i;
    return intoRange(run[k] ?? run[6] ?? floor, voice.floor);
  });
}

/** When each roll-call note falls (seconds after the first) and how long it is held. */
export function rollCallTiming(
  n: number,
  gestureSeconds: number,
): { readonly gap: number; readonly holds: readonly number[] } {
  const { spreadMs, minGapMs, ringMs } = CLIMAX.rollCall;
  const gap = Math.min(gestureSeconds, Math.max(minGapMs / 1000, spreadMs / 1000 / Math.max(1, n)));
  return { gap, holds: Array.from({ length: n }, (_, i) => (n - 1 - i) * gap + ringMs / 1000) };
}

/** Each roll-call note's level: full for one or two singers, softer as the run grows, so the chord it builds stays a sparkle over the ring, never a second tutti. */
export function rollCallGain(n: number): number {
  return CLIMAX.rollCall.gain / Math.sqrt(Math.max(1, n / 2));
}
