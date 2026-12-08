/**
 * Jungle: Afro-Cuban 12/8 in A major at 120 dotted-quarter beats a minute.
 *
 * Twelve eighth-notes to the bar, felt in four groups of three, and over them
 * the bell: the bembe pattern (seven strokes, "x . x . x x . x . x . x"), which
 * is the clock every other player in an Afro-Cuban band listens to. The low
 * drum plays the four beats underneath it, and the two rubbing against each
 * other (four in the drum, seven in the bell) is the whole feel of the music.
 * The shaker marks the groups, the bass lands on the one and the "and" of the
 * third beat, and a cello holds the chord.
 *
 * ONE tune, eight bars, played right through on the kalimba, the thumb piano of
 * Africa. Its first bar is the first bar of Granny's theme (fifth, third,
 * fifth, octave), one note to a beat; the second answers with a run of triplets
 * down the scale, the opening returns on bar three, the second half climbs to
 * the high C sharp and walks home to A. The marimba plays it an octave below the
 * whole way through, the xylophone and the flute double it in the second half,
 * a third and an octave up. Everyone else keeps to the beats or the gaps.
 *
 * Line-up: the bell, the low drum, the kalimba and the shaker first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { shiftDegrees } from './degreeShift';
import { CLEARING_ROOM } from './rooms';
import { held, line, struck } from './shared';

const TUNE: Bars = [
  "5 - - 3 - - 5 - - 1' - -",
  '6 - 5 4 - 3 2 - - - - -',
  "5 - - 3 - - 5 - - 1' - -",
  '6 - 5 4 3 2 3 - - 2 - -',
  "3 - - 5 - - 1' - - 3' - -",
  "2' - 1' 7 - 6 5 - - 6 - -",
  "1' - 7 6 - 5 4 - 3 2 - 3",
  '1 - - - - - - - - - - -',
];
/** One note a beat: what a barely-spinning kalimba player thumbs of it. */
const OUTLINE: Bars = [
  "5 3 5 1'",
  '6 4 2 -',
  "5 3 5 1'",
  '6 3 3 2',
  "3 5 1' 3'",
  "2' 7 5 6",
  "1' 6 4 2",
  '1 - - -',
];
function secondHalf(bars: Bars): Bars {
  return ['.', '.', '.', '.', ...bars.slice(4)];
}
const SECOND_OUTLINE: Bars = ['.', '.', '.', '.', ...OUTLINE.slice(4)];

const BELL = 'x! . x . x x? . x . x? . x';
const OPENING = { closedHz: 1000, openHz: 16000 } as const;

export const JUNGLE_SCORE: Score = {
  id: 'jungle',
  bpm: 120,
  stepsPerBar: 12,
  stepsPerBeat: 3,
  tonic: 'A',
  mode: 'major',
  chords: ['A', 'D', 'A', 'E', 'F#m', 'Bm', 'E', 'A'],
  swing: 0,
  // Measured 2026-12-08: the full band peaked at 1.04, so the whole score sits a little lower.
  trim: 0.88,
  fx: { fullness: OPENING },

  bed: [
    line('cello_sus', 45, 0.12, ['r - - - - -'], true),
    line('tom_lo', 0, 0.18, ['x . . . . . x . . . . .']),
    line('shaker', 0, 0.1, ['x? . . x? . . x? . . x? . .']),
  ],

  seats: [
    struck('bell', 'Bembe Bell', 'cowbell', 0, 1.7, [BELL], {
      light: ['x . . x . . x . . x . .'],
      spray: 'claves',
    }),
    struck('drum', 'Low Drum', 'tom_lo', 0, 1.8, ['x! . . x . . x . . x . .'], {
      light: ['x . . . . . x . . . . .'],
      spray: 'conga',
    }),
    struck('kalimba', 'Kalimba', 'syn_kalimba', 57, 2.2, TUNE, {
      light: OUTLINE,
      ornament: line('syn_kalimba', 69, 0.3, TUNE),
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.8, ['x? . x? x . x? x? . x? x . x?'], {
      light: ['x . . x . . x . . x . .'],
    }),
    struck(
      'bass',
      'Bass',
      'bass_pizz',
      33,
      0.9,
      ['z . . . . . . . . z . .', 'z . . . . . z . . z . .'],
      {
        light: ['z . . .'],
        sprayFloor: 45,
      },
    ),
    struck('marimba', 'Marimba', 'marimba', 45, 0.55, shiftDegrees(TUNE, -7), {
      light: shiftDegrees(OUTLINE, -7),
    }),
    struck('conga', 'Congas', 'conga', 0, 0.5, ['x . . . . . x? . . . . .'], {
      light: ['x . . .'],
    }),
    held('pad', 'Strings', 'syn_strings', 52, 0.35, ['a+c - - - - -'], {
      light: ['a - - -'],
    }),
    held('flute', 'Flute', 'flute_sus', 69, 0.5, secondHalf(shiftDegrees(TUNE, 0)), {
      light: SECOND_OUTLINE,
    }),
    struck('claves', 'Claves', 'claves', 0, 0.35, ['x . . . . . . . . . . .', '.'], {
      light: ['x . . .', '.'],
    }),
    struck('harp', 'Harp', 'harp', 57, 0.35, ['. a . . b . . c . . b .'], {
      light: ['. a . .'],
    }),
    struck('xylo', 'Xylophone', 'xylo', 69, 0.45, secondHalf(shiftDegrees(TUNE, -2)), {
      light: shiftDegrees(SECOND_OUTLINE, -2),
    }),
    struck('vibes', 'Vibraphone', 'vibes', 57, 0.35, ['a+c . . . . . a+c . . . . .'], {
      light: ['a+c . . .'],
    }),
    held('chant', 'Chant', 'syn_vox_ooh', 45, 0.4, ['a+c - - - - -'], {
      light: ['a - - -'],
    }),
    held('horn', 'French Horn', 'horn_sus', 45, 0.4, ['a - - -'], {
      light: ['a - - -'],
    }),
    struck(
      'bird',
      'Jungle Bird',
      'syn_whistle',
      69,
      0.4,
      [
        '.',
        ". . . . . . . . . 1' 3' 1'",
        '.',
        ". . . . . . . . . 3' 2' 1'",
        '.',
        ". . . . . . . . . 1' 3' 1'",
        '.',
        '. . . . . . . . . 2 1 -',
      ],
      {
        light: ['.', '. . . 1'],
      },
    ),
    struck(
      'timpani',
      'Big Drum',
      'timpani',
      38,
      0.7,
      [
        'r . . . . . . . . . . .',
        '.',
        '.',
        'r . . . . . . . . r r r',
        'r . . . . . . . . . . .',
        '.',
        '.',
        'r . . . . . r . . r r r',
      ],
      {
        light: ['r . . .', '.', '.', '.'],
      },
    ),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.3, ['. . x . . x . . x . . x'], {
      light: ['. . x .'],
    }),
  ],

  lineup: [
    'bell',
    'drum',
    'kalimba',
    'shaker',
    'bass',
    'marimba',
    'conga',
    'pad',
    'flute',
    'claves',
    'harp',
    'xylo',
    'vibes',
    'chant',
    'horn',
    'bird',
    'timpani',
    'tambourine',
  ],

  // The last third: the congas roll over the bell and the chant holds the chord.
  finale: [
    line('conga', 0, 0.45, ['. . x . x . . x x . x .']),
    line('syn_vox_ooh', 45, 0.3, ['a+c - - - - -'], true),
  ],
  // The dance: the kalimba and the marimba play the opening of the tune together over bell, drums and chant.
  frenzy: [
    line('syn_kalimba', 57, 0.6, ["5 - - 3 - - 5 - - 1' - -", "5 - - 3 - - 5 - - 1' - -"]),
    line('marimba', 45, 0.5, ["5 - - 3 - - 5 - - 1' - -"]),
    line('cowbell', 0, 0.6, [BELL]),
    line('tom_lo', 0, 0.8, ['x! . . x . . x . . x . .']),
    line('syn_vox_ooh', 45, 0.5, ['a+c+d - - - - -'], true),
    line('timpani', 38, 0.55, ['r . . . . . . . . . . .']),
    line('cymbal_crash', 0, 0.35, ['x . . . . . . . . . . .']),
  ],

  room: CLEARING_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'shaker',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      lead: 'syn_kalimba',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
      knock: 'marimba',
    },
  },
};
