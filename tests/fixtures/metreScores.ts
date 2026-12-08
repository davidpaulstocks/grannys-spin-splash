/**
 * Small scores in other metres, for tests only (not shipped): a waltz in 3/4,
 * a jig in 6/8 and a slow 12/8, each with a bass, a pad that plays the chord's
 * third and a drum. Bars are written for twelve steps.
 */

import type { Part, Score } from '../../src/audio/orchestra/score.types';
import { held, line, struck } from '../../src/audio/scores/shared';

const BASS_WALTZ = 'z . . . . . z . . . . .';
const PAD = 't - - - - - - - - - - -';

function band(bass: string, hits: string): readonly Part[] {
  return [
    struck('bass', 'Bass', 'bass_pizz', 31, 0.8, [bass]),
    held('pad', 'Pad', 'cello_sus', 48, 0.6, [PAD]),
    struck('drum', 'Drum', 'snare', 0, 0.6, [hits]),
  ];
}

const COMMON = {
  tonic: 'C',
  mode: 'major',
  chords: ['C F', 'G C', 'C F', 'G C', 'C F', 'G C', 'C F', 'G C'],
  swing: 0.2,
  bed: [],
  lineup: ['bass', 'pad', 'drum'],
  finale: [line('tambourine', 0, 0.3, ['x . . . . . x . . . . .'])],
  frenzy: [line('tambourine', 0, 0.3, ['x . x . x . x . x . x .'])],
} as const;

/** 3/4 at 120 beats a minute: twelve steps a bar, four a beat. */
export const WALTZ_SCORE: Score = {
  ...COMMON,
  id: 'waltz',
  bpm: 120,
  stepsPerBar: 12,
  stepsPerBeat: 4,
  suspendUntilFull: true,
  seats: band(BASS_WALTZ, 'x . . x . x . . x . x .'),
};

/** 6/8 at 60 dotted-quarter beats a minute: twelve steps a bar, six a beat, two beats a bar. */
export const JIG_SCORE: Score = {
  ...COMMON,
  id: 'jig',
  bpm: 60,
  stepsPerBar: 12,
  stepsPerBeat: 6,
  seats: band('z . . . . . z . . . . .', 'x . . x . . x . . x . .'),
};

/** 12/8 at 90 dotted-quarter beats a minute: twelve steps a bar, three a beat, four beats a bar. */
export const SLOW_TWELVE_EIGHT_SCORE: Score = {
  ...COMMON,
  id: 'slow12',
  bpm: 90,
  stepsPerBar: 12,
  stepsPerBeat: 3,
  seats: band('z . . z . . z . . z . .', 'x x x x'),
};
