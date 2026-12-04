/**
 * Desert: a caravan in G hijaz at 100 BPM. Hijaz is the scale of the oud and
 * the ney: a major third sitting on top of a flattened second (G, A flat,
 * B), a wide crooked step that sounds like nowhere else. The drums play
 * maqsum, the walking rhythm of the Middle East (DUM tek . tek DUM . tek .),
 * the oud plucks a drone and a riff, and the flute plays a tune full of
 * turns around that crooked step, falling B, A flat, G to come home. A
 * fiddle answers the end of each half with a trill.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, oud and flute first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DUNES_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The flute's tune, in scale degrees of G hijaz (G Ab B C D Eb F). */
const NEY: Bars = [
  '1 - 2 3 2 1 7, 1',
  '2 - 4 6 4 - 2 -',
  '3 - 5 - 4 3 2 3',
  '4 - - - 2 - 7, -',
  '5 - 6 5 4 3 2 3',
  "4 - 6 - 1' - 6 4",
  '6 - 4 2 4 - 2 -',
  '3 2 1 - - - . .',
];

export const DESERT_SCORE: Score = {
  id: 'desert',
  bpm: 100,
  tonic: 'G',
  mode: 'hijaz',
  chords: ['G', 'Ab', 'G', 'Fm', 'G', 'Cm', 'Ab', 'G'],
  swing: 0,

  bed: [
    line('cello_sus', 43, 0.14, ['r - - -'], true),
    line('harp', 43, 0.2, ['r . . r']),
    line('tambourine', 0, 0.08, ['. x? . x?']),
  ],

  seats: [
    struck('bass', 'Double Bass', 'bass_pizz', 31, 0.9, ['z . . . z . . z'], {
      light: ['z . z .'],
      sprayFloor: 43,
    }),
    struck('oud', 'Oud', 'harp', 43, 0.75, ['r . . r f . r .', 'r . r . f r . t'], {
      icon: 'acoustic_guitar',
      light: ['r . f .'],
    }),
    held('ney', 'Desert Flute', 'flute_sus', 67, 0.8, NEY, {
      icon: 'flute',
      light: [
        '1 - 2 -',
        '2 - 4 -',
        '3 - 4 -',
        '4 - 2 -',
        '5 - 4 -',
        "4 - 1' -",
        '6 - 4 -',
        '3 1 - -',
      ],
      ornament: line('flute_stac', 79, 0.25, ['. . . . . . . c']),
    }),
    struck('dum', 'Goblet Drum', 'tom_lo', 0, 0.9, ['x . . . x . . .'], {
      icon: 'congas',
      light: ['x . x .'],
      with: [line('conga', 0, 0.5, ['. x . x . . x .'])],
    }),
    struck(
      'riq',
      'Jingle Drum',
      'tambourine',
      0,
      0.5,
      ['x! x? x? x x? x? x! x? x? x x? x? x! x? x x?'],
      {
        light: ['x . x .'],
      },
    ),
    struck(
      'fiddle',
      'Caravan Fiddle',
      'violin_spic',
      67,
      0.6,
      [
        '.',
        '.',
        '.',
        '4 5 4 5 4 2 7, 2 4 . . . . . . .',
        '.',
        '.',
        '.',
        '3 4 3 4 3 2 1 2 3 . . . . . . .',
      ],
      {
        icon: 'violin',
        light: ['.', '.', '.', '4 4 . .', '.', '.', '.', '3 3 . .'],
      },
    ),
    struck('zills', 'Finger Cymbals', 'triangle', 0, 0.4, ['. . x . . x . .'], {
      icon: 'cymbal',
      light: ['. x . .'],
    }),
    struck('qanun', 'Zither', 'marimba', 55, 0.45, ['a a a a c c c c b b b b c c c c'], {
      icon: 'harp',
      light: ['a c b c'],
    }),
    held('reed', 'Reed Pipe', 'oboe_sus', 55, 0.45, ['c - - - - - - -'], {
      icon: 'clarinet',
      light: ['c -'],
    }),
    held('cello', 'Low Strings', 'cello_sus', 43, 0.55, ['r - - - - - - -'], {
      icon: 'cello',
      light: ['r -'],
    }),
    struck('camelbells', 'Camel Bells', 'cowbell', 0, 0.4, ['x . . . . . x? .'], {
      light: ['x . . .'],
    }),
    struck('sand', 'Sand Shaker', 'shaker', 0, 0.4, ['x? x? x x? x? x? x x?'], {
      light: ['. x . x'],
    }),
    held('horn', 'French Horn', 'horn_sus', 55, 0.45, ['.', 'a - - - - - - -'], {
      light: ['.', 'a -'],
    }),
    struck('lantern', 'Lantern Bells', 'glock', 79, 0.4, ['. . . . . . . c', '.'], {
      icon: 'glockenspiel',
      light: ['. . . c', '.'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 43, 0.55, ['z . . z . . f .'], {
      light: ['z . . z'],
    }),
    struck('coins', 'Coin Tambourine', 'sleighbells', 0, 0.35, ['. x . . . x . x'], {
      icon: 'tambourine',
      light: ['. x . x'],
    }),
    struck(
      'snake',
      'Snake Clarinet',
      'clarinet_stac',
      55,
      0.5,
      ['1 2 3 2 1 . . .', '.', '.', '.'],
      {
        icon: 'clarinet',
        light: ['1 3 1 .', '.', '.', '.'],
      },
    ),
    struck('claydrum', 'Clay Drum', 'conga', 0, 0.55, ['. . x x . . x .', 'x . x x . x x .'], {
      icon: 'congas',
      light: ['. x . x'],
    }),
  ],

  lineup: [
    'bass',
    'oud',
    'ney',
    'dum',
    'riq',
    'fiddle',
    'zills',
    'qanun',
    'reed',
    'cello',
    'camelbells',
    'sand',
    'horn',
    'lantern',
    'bassoon',
    'coins',
    'snake',
    'claydrum',
  ],

  // The last third: the caravan breaks into a trot.
  finale: [
    line('violin_spic', 67, 0.4, ['a b c b a b c d c d c b a b c b']),
    line('tom_lo', 0, 0.45, ['x . . x x . x .']),
    line('tambourine', 0, 0.3, ['x x x! x x x x! .']),
  ],
  // The oasis: the whole caravan dancing.
  frenzy: [
    line('flute_stac', 67, 0.4, ['c d c a c d c a b c b a b c d .']),
    line('trumpet_stac', 55, 0.5, ['r . r t . r t f']),
    line('tom_lo', 0, 0.5, ['x . . x x . x x']),
    line('tambourine', 0, 0.35, ['x! x x x! x x x! x']),
    line('timpani', 31, 0.55, ['r . . r . . f r']),
    line('harp', 43, 0.4, ["r f o f' o f r f o f' o f r f o ."]),
  ],

  // Open sand under a big sky, nearly dry; the caravan's own drums, bells and flute play the set pieces.
  room: DUNES_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      shimmer: 'sleighbells',
      ting: 'triangle',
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
