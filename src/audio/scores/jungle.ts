/**
 * Jungle — a percussion ensemble in A major at 112 BPM, bright and bouncing.
 * The bass walks a three-three-two (the pulse every part leans on), a marimba
 * bounces the chords across it, and the tune is a flute calling like a bird:
 * a two-beat call, then the same shape a step higher, round an eight-bar
 * form that lifts to F sharp minor in bar five and comes home. Around them
 * sit congas, maracas, a xylophone answering in the gaps, tom-toms, a
 * vibraphone, claves on the son clave, a cowbell, a big drum and the rest.
 * Eighteen musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite, the
 * jazz combo's vibraphone and the rhythm section's congas and toms), so the
 * band costs no download.
 *
 * Line-up: bass, marimba and flute first (a root, a harmony and a tune), then
 * congas and maracas, so five already sound like the jungle.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CLEARING_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The flute's bird call: scale degrees of A major, shaped to each bar's chord (A, D, A, E, F#m, D, E, A). */
const FLUTE_CALL: Bars = [
  "5 . 3 5 1' . 5 .",
  "6 . 4 6 1' . 6 .",
  '5 . 3 5 3 . 1 .',
  '2 . 5 7 5 . . .',
  "6 . 1' 6 3 . 6 .",
  "4 . 6 4 6 . 1' .",
  "7 . 5 7 2' . 7 .",
  "1' . 5 3 1 . . .",
];

/** The call with only its landing notes: what the flute plays while its spinner is still slow. */
const FLUTE_CALL_LIGHT: Bars = [
  '5 . . . 5 . . .',
  '6 . . . 6 . . .',
  '5 . . . 3 . . .',
  '2 . . . 5 . . .',
  '6 . . . 3 . . .',
  '4 . . . 6 . . .',
  '7 . . . 7 . . .',
  "1' . . . 1 . . .",
];

/** The son clave, two bars long: three strokes, then two. */
const SON_CLAVE: Bars = ['x . . x . . x .', '. . x . x . . .'];

export const JUNGLE_SCORE: Score = {
  id: 'jungle',
  bpm: 112,
  tonic: 'A',
  mode: 'major',
  chords: ['A', 'D', 'A', 'E', 'F#m', 'D', 'E', 'A'],
  swing: 0,

  bed: [
    line('marimba', 57, 0.16, ['a+c . . . a+c . . .']),
    line('bass_pizz', 33, 0.3, ['z . . .']),
    line('shaker', 0, 0.14, ['x? x? x? x?']),
  ],

  seats: [
    // ── The opening trio and the hand drums: a root, a harmony, a tune ───
    struck('bass', 'Double Bass', 'bass_pizz', 33, 0.9, ['z . . z . . f .'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 45, 0.38, ['z . . z . . f .']),
      sprayFloor: 45,
    }),
    struck('marimba', 'Marimba', 'marimba', 57, 0.8, ['a+c . b a+c . b c .'], {
      light: ['a+c . . . a+c . . .'],
      ornament: line('marimba', 69, 0.32, ['. a . c . b . c']),
    }),
    struck('flute', 'Flute', 'flute_stac', 69, 0.8, FLUTE_CALL, {
      light: FLUTE_CALL_LIGHT,
    }),
    struck('congas', 'Congas', 'conga', 0, 0.7, ['x . x? x . x x? .'], {
      light: ['x . . x'],
    }),
    struck('maracas', 'Maracas', 'shaker', 0, 0.5, ['x? x x? x x? x x? x'], {
      light: ['x . x .'],
    }),

    // ── The rest of the clearing joins in ────────────────────────────────
    struck('xylophone', 'Xylophone', 'xylo', 69, 0.6, ['. . . . . a c b', '. . . . . c b a'], {
      light: ['. . . . . a . .'],
    }),
    struck('toms', 'Tom-Toms', 'tom_lo', 0, 0.75, ['. . . . . . x x', '. . . . x . x x'], {
      light: ['. . . x'],
      with: [line('tom_hi', 0, 0.5, ['. . . x . . . .'])],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 57, 0.5, ['a+b+c . . . . . . .'], {
      light: ['a+c . . .'],
    }),
    struck('claves', 'Claves', 'claves', 0, 0.5, SON_CLAVE, {
      icon: 'clappers',
      light: ['x . . .', '. . x .'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.42, ['x . x . x . x .'], {
      light: ['x . . .'],
    }),
    struck('bigdrum', 'Big Drum', 'timpani', 33, 0.9, ['r . . . . . r .', 'r . . . . . . .'], {
      light: ['r . . .'],
    }),
    held('piccolo', 'Piccolo', 'flute_sus', 76, 0.42, ['. . . . c - - -', '. . . . b - - -'], {
      light: ['. . . . c - - -', '. . . . . . . .'],
    }),
    struck('glock', 'Glockenspiel', 'glock', 81, 0.5, ['d . . . . . a .', '. . . . d . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck('harp', 'Harp', 'harp', 57, 0.5, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 1.05, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'clarinet',
      'Clarinet',
      'clarinet_stac',
      57,
      0.55,
      ['. . t . f . t .', '. . f . o . f .'],
      {
        light: ['. . t . . . . .'],
      },
    ),
    struck(
      'cymbal',
      'Cymbal',
      'cymbal_crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
  ],

  lineup: [
    'bass',
    'marimba',
    'flute',
    'congas',
    'maracas',
    'xylophone',
    'toms',
    'vibes',
    'claves',
    'cowbell',
    'bigdrum',
    'piccolo',
    'glock',
    'harp',
    'bassdrum',
    'tambourine',
    'clarinet',
    'cymbal',
  ],

  // The last third: marimba runs, the big drum and the congas drive it home.
  finale: [
    line('marimba', 69, 0.4, ['a c b c a c b c']),
    line('timpani', 33, 0.5, ['r . . r . . r .']),
    line('conga', 0, 0.34, ['x x? x x? x x? x x?']),
  ],
  // Carnival in the clearing: the marimba plays a montuno, the flute dances on top and every drum answers.
  frenzy: [
    line('marimba', 57, 0.5, ['a . c d . c a . c d . c a . d c']),
    line('flute_stac', 81, 0.4, ["5 . 6 5 3 . 5 . 1' . 6 5 6 . 5 ."]),
    line('conga', 0, 0.5, ['x x? x x x? x x x? x x x? x x? x x x']),
    line('cowbell', 0, 0.4, ['x . x . x . x x']),
    line('timpani', 33, 0.55, ['r . . r . . f r']),
    line('bass_drum', 0, 0.8, ['x . . x . . x .']),
  ],

  // A clearing among the trees; the ensemble's own drums and mallets play the lean-in, the fanfare, the closing chord and the chimes.
  room: CLEARING_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'flute_sus',
      pad: 'clarinet_sus',
      lead: 'flute_stac',
      pluck: 'marimba',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
