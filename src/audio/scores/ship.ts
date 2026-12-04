/**
 * Pirate Ship: a sea shanty in D dorian at 104 BPM with a lilt. Dorian is the
 * shanty mode: a minor key whose sixth is bright, so the G major chord in bar
 * six lifts like a sail filling. The bass and the stomp go "heave ... ho",
 * the squeezebox pumps on the off-beats, and the fiddle sings a four-bar
 * verse that the tin whistle answers at the end of each line, then harmonises
 * with a clarinet a third below when the verse comes round again.
 *
 * Written only for instruments already recorded, so the band costs no download.
 * Line-up: bass, squeezebox and fiddle first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DECK_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** A lilt: off-beat eighths a twelfth of a bar late (triplet swing is 1/6). */
const SHANTY_SWING = 1 / 12;

/** The fiddle's verse, in scale degrees of D dorian (D E F G A B C). */
const FIDDLE_TUNE: Bars = [
  '1 - 3 4 5 - 5 -',
  '4 - 2 4 7 - 4 -',
  '5 - 5 6 5 - 3 1',
  '2 - 4 2 1 - - -',
  "1' - 7 5 3 - 5 -",
  "6 - 1' 6 4 - 6 -",
  '7 - 4 2 4 - 2 -',
  '1 - 3 2 1 - - -',
];

/** The tin whistle: silent under the first lines, answering their ends, then a jig over the second half. */
const WHISTLE_ANSWER: Bars = [
  '. . . . . . . .',
  '. . . . 4 2 4 7',
  '. . . . . . . .',
  ". . . . 1' 2' 1' 5",
  '5 . 5 6 5 . 3 .',
  ". . . . 6 1' 6 4",
  '. . . . 7 4 2 4',
  "1' . 5 . 1' . . .",
];

/** The clarinet joins for the second half, a third under the fiddle. */
const CLARINET_THIRDS: Bars = [
  '. . . . . . . .',
  '. . . . . . . .',
  '. . . . . . . .',
  '. . . . . . . .',
  '6 - 5 3 1 - 3 -',
  '4 - 6 4 2 - 4 -',
  '5 - 2 7, 2 - 7, -',
  '3 - 5 4 3 - - -',
];

export const SHIP_SCORE: Score = {
  id: 'ship',
  bpm: 104,
  tonic: 'D',
  mode: 'dorian',
  chords: ['Dm', 'C', 'Dm', 'C Dm', 'Dm', 'G', 'C', 'Dm'],
  swing: SHANTY_SWING,

  bed: [
    line('horn_sus', 50, 0.14, ['a+c - - -'], true),
    line('bass_pizz', 38, 0.3, ['z . . .']),
    line('shaker', 0, 0.14, ['x? . x? x?']),
  ],

  seats: [
    struck('bass', 'Double Bass', 'bass_pizz', 38, 0.9, ['z . . z f . . .', 'z . . z f . z .'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 50, 0.38, ['. . z . . . f .']),
      sprayFloor: 50,
    }),
    held('squeezebox', 'Squeezebox', 'organ', 53, 0.75, ['. a+c - . . b+c - .'], {
      light: ['a+c - - -'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 62, 0.85, FIDDLE_TUNE, {
      light: [
        '1 - 5 -',
        '4 - 7 -',
        '5 - 3 -',
        '2 - 1 -',
        "1' - 3 -",
        '6 - 4 -',
        '7 - 4 -',
        '1 - - -',
      ],
      ornament: line('violin_pizz', 62, 0.36, ['. a . c . b . .']),
    }),
    struck('stomp', 'Stomping Drum', 'bass_drum', 0, 1.15, ['x . . . x . . x'], {
      light: ['x . . .'],
    }),
    struck('snare', 'Snare & Tambourine', 'snare', 0, 0.85, ['. . x . . x x .'], {
      light: ['. . x .'],
      with: [line('tambourine', 0, 0.38, ['x? x x? x x? x x? x'])],
      spray: 'tambourine',
    }),
    struck('whistle', 'Tin Whistle', 'flute_stac', 74, 0.7, WHISTLE_ANSWER, {
      icon: 'flute',
      light: ['.', '. . 4 .', '.', ". . 1' .", '5 . 5 .', '. . 6 .', '. . 7 .', "1' . 1' ."],
    }),
    struck('guitar', 'Guitar', 'jazz_guitar', 50, 0.55, ['r . f o . f o f', 'r . f o . o f .'], {
      icon: 'acoustic_guitar',
      light: ['r . o .'],
    }),
    struck('tuba', 'Tuba', 'tuba_stac', 38, 1.05, ['z . . . . . f .'], {
      light: ['z . . .'],
      sprayFloor: 50,
    }),
    struck(
      'cannon',
      'Cannon Drum',
      'timpani',
      38,
      0.9,
      ['r . . . . . . .', '.', '.', '. . . . . . f r'],
      { icon: 'bass_drum', light: ['r . . .', '.', '.', '.'] },
    ),
    struck('shaker', 'Shaker', 'shaker', 0, 0.5, ['x . x? x x . x? x x . x? x x . x? x'], {
      light: ['x . x .'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 62, 0.55, CLARINET_THIRDS, {
      light: ['.', '.', '.', '.', '6 - 1 -', '4 - 2 -', '5 - 2 -', '3 - - -'],
    }),
    struck(
      'bell',
      "Ship's Bell",
      'glock',
      74,
      0.55,
      ['c . . . . . . .', '.', 'c . . . c . . .', '.'],
      {
        light: ['c . . .', '.'],
      },
    ),
    held('cello', 'Cello', 'cello_sus', 38, 0.6, ['r+f - - - - - - -'], {
      light: ['r - - -'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      45,
      0.55,
      ['r . . . . . . .', '. . . . f . r .'],
      {
        light: ['r . . .', '.'],
      },
    ),
    held('horn', 'French Horn', 'horn_sus', 50, 0.5, ['. . . . c - - -', 'b - - - . . . .'], {
      light: ['. . c -', 'b - . .'],
    }),
    struck(
      'cymbal',
      'Cymbal',
      'cymbal_crash',
      0,
      0.5,
      ['x . . . . . . .', '.', '.', '.', '.', '.', '.', '. . . . . . x? x'],
      {
        light: ['x . . .', '.', '.', '.'],
      },
    ),
    struck('harp', 'Harp', 'harp', 50, 0.5, ['.', '.', '.', "r t f o t' f' o' ."], {
      light: ['.', '.', '.', 'r f o .'],
    }),
    struck(
      'trumpet',
      'Trumpet',
      'trumpet_stac',
      62,
      0.8,
      ['.', '. . . . . . r f', '.', '. . . . r r f .'],
      {
        light: ['.', '. . . r', '.', '. . r .'],
      },
    ),
  ],

  lineup: [
    'bass',
    'squeezebox',
    'fiddle',
    'stomp',
    'snare',
    'whistle',
    'guitar',
    'tuba',
    'cannon',
    'shaker',
    'clarinet',
    'bell',
    'cello',
    'trombone',
    'horn',
    'cymbal',
    'harp',
    'trumpet',
  ],

  // The last third: the fiddle breaks into a reel and the cannon drum drives it.
  finale: [
    line('violin_spic', 62, 0.4, ['1 2 3 4 5 4 3 2 1 2 3 5 4 3 2 1']),
    line('timpani', 38, 0.5, ['r . . r . . f .']),
    line('tambourine', 0, 0.3, ['x x? x! x? x x? x! x?']),
  ],
  // All hands: the trumpet calls, the whistle trills and the whole deck stamps.
  frenzy: [
    line('trumpet_stac', 62, 0.6, ['o . f o . f o .']),
    line('flute_stac', 74, 0.36, ["5 6 5 6 5 6 7 1' 7 6 5 6 5 3 5 1'"]),
    line('snare', 0, 0.4, ['x x x! x x x x! x x x x! x x x! x! x!']),
    line('bass_drum', 0, 0.8, ['x . x . x . x x']),
    line('timpani', 38, 0.55, ['r . f, . r . f, r']),
  ],

  // An open deck; the shanty band's own drums and bells play the lean-in, the fanfare, the closing chord and the chimes.
  room: DECK_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'tambourine',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      lead: 'flute_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
