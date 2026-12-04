/**
 * Under the Sea: a slow sway in F lydian at 76 BPM, with a triplet lilt.
 * Lydian is the weightless mode: a major scale whose fourth note is raised
 * (B natural here), so nothing ever pulls down to earth. The harp rolls up
 * and down each chord like a swell, the cello holds one long note under
 * everything, and the vibraphone sings a slow tune that rests on that raised
 * fourth in its second bar and ends on the third of the chord, unresolved,
 * like something drifting away. An oboe answers every other line from
 * further off.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: cello, harp and vibraphone first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { REEF_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** A slow sway: off-beat eighths land two-thirds of the way through the beat. */
const SWAY = 1 / 6;

/** The vibraphone's tune, in scale degrees of F lydian (F G A B C D E). */
const DRIFT: Bars = [
  '3 - 5 - 7 - 6 5',
  '4 - - - 2 - - -',
  '4 - 5 - 7 - 5 4',
  '3 - - - 5 - - -',
  "1' - 7 - 5 - 3 -",
  "2' - 1' 7 6 - 4 -",
  '5 - 4 - 3 - 5 -',
  '3 - - - - - . .',
];

/** The oboe, from further off: it answers the ends of the second and fourth lines. */
const SIREN: Bars = [
  '.',
  '.',
  '7 - 5 - 4 - - -',
  '3 - - - . . . .',
  '.',
  '.',
  '5 - 4 - 3 - - -',
  '1 - - - . . . .',
];

export const SEA_SCORE: Score = {
  id: 'sea',
  bpm: 76,
  tonic: 'F',
  mode: 'lydian',
  chords: ['Fmaj7', 'G/F', 'Em7', 'Am7', 'Fmaj7', 'G', 'Em7 Am7', 'Fmaj7'],
  swing: SWAY,

  bed: [
    line('cello_sus', 41, 0.16, ['z - - -'], true),
    line('harp', 53, 0.12, ['a . c .']),
    line('shaker', 0, 0.08, ['x? . x? .']),
  ],

  seats: [
    held('cello', 'Deep Cello', 'cello_sus', 41, 0.8, ['z - - - - - - -'], {
      light: ['z -'],
    }),
    struck('harp', 'Harp', 'harp', 41, 0.75, ["r f s o t' f' s' f' t' o s f r f s f"], {
      light: ["r f o t'"],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 65, 0.8, DRIFT, {
      light: [
        '3 - 7 -',
        '4 - 2 -',
        '4 - 7 -',
        '3 - 5 -',
        "1' - 5 -",
        "2' - 6 -",
        '5 - 3 -',
        '3 - - -',
      ],
      ornament: line('glock', 77, 0.25, ['. . . . . . . c']),
    }),
    held('horn', 'French Horn', 'horn_sus', 53, 0.5, ['. . a+c - - - . .'], {
      light: ['. a+c - .'],
    }),
    held(
      'clarinet',
      'Low Clarinet',
      'clarinet_sus',
      53,
      0.5,
      ['. . . . . . a b', 'c - - - . . . .'],
      {
        light: ['. . . a', 'c - . .'],
      },
    ),
    struck(
      'bubbles',
      'Bubbles',
      'glock',
      72,
      0.4,
      ['. . . c . . . . . d . . . . . .', '. . . . . . b . . . . . c . . .'],
      {
        icon: 'glockenspiel',
        light: ['. c . .', '. . b .'],
      },
    ),
    held('violins', 'Violins', 'violin_sus', 65, 0.45, ['a+c - - - - - - -'], {
      light: ['a -'],
    }),
    held(
      'flute',
      'Flute',
      'flute_sus',
      77,
      0.45,
      [
        '.',
        '.',
        '.',
        '.',
        '5 - - - 7 - - -',
        '6 - - - 4 - - -',
        '5 - - - 3 - - -',
        '5 - - - - - - -',
      ],
      {
        light: ['.', '.', '.', '.', '5 -', '6 -', '5 -', '5 -'],
      },
    ),
    struck('waves', 'Waves', 'cymbal_swell', 0, 0.45, ['x . . . . . . .', '.'], {
      icon: 'cymbal',
      light: ['x . . .', '.'],
    }),
    struck('tide', 'Tide Shaker', 'shaker', 0, 0.35, ['x? . x? x? . x? x? .'], {
      light: ['x? . x? .'],
    }),
    held('oboe', 'Siren Oboe', 'oboe_sus', 65, 0.5, SIREN, {
      icon: 'clarinet',
      light: ['.', '.', '7 - 4 -', '3 - . .', '.', '.', '5 - 3 -', '1 - . .'],
    }),
    struck('piano', 'Piano', 'piano', 65, 0.4, ['r . . . . . f .'], {
      light: ['r . . .'],
    }),
    struck('coral', 'Coral Marimba', 'marimba', 53, 0.45, ['a . . c . . b .'], {
      icon: 'marimba',
      light: ['a . . c'],
    }),
    held('whale', 'Whale Song', 'trombone_sus', 41, 0.45, ['.', '.', '.', 'r - - - f - - -'], {
      icon: 'trombone',
      light: ['.', '.', '.', 'r - f -'],
    }),
    struck('drum', 'Heartbeat Drum', 'bass_drum', 0, 0.7, ['x . . . . . x? .'], {
      light: ['x . . .'],
    }),
    struck('pearl', 'Pearl Triangle', 'triangle', 0, 0.35, ['. . . . . . . x'], {
      light: ['. . . x'],
    }),
    held('organ', 'Deep Organ', 'organ', 41, 0.4, ['r - - - - - - -'], {
      light: ['r -'],
    }),
    held('viola', 'Violas', 'viola_sus', 53, 0.4, ['b - - - - - c -'], {
      icon: 'violin',
      light: ['b -'],
    }),
  ],

  lineup: [
    'cello',
    'harp',
    'vibes',
    'horn',
    'clarinet',
    'bubbles',
    'violins',
    'flute',
    'waves',
    'tide',
    'oboe',
    'piano',
    'coral',
    'whale',
    'drum',
    'pearl',
    'organ',
    'viola',
  ],

  // The last third: the current picks up and the harp runs faster.
  finale: [
    line('harp', 53, 0.4, ['a c b d c b a c b d c b a c b d']),
    line('vibes', 65, 0.35, ['a+c . . a+c . . a+c .']),
    line('timpani', 41, 0.4, ['r . . . r . . .']),
  ],
  // The tide comes in: the harp sweeps three octaves and the horns hold the whole chord.
  frenzy: [
    line('harp', 41, 0.45, ["r f o t' f' o' f' t' o f r f o t' f' o'"]),
    line('horn_sus', 53, 0.4, ['a+b+c - - - - - - -'], true),
    line('glock', 72, 0.34, ['d . c . d . c . d c b a b c d c']),
    line('bass_drum', 0, 0.7, ['x . . x? . . x .']),
    line('cymbal_swell', 0, 0.4, ['x . . . . . . .']),
    line('timpani', 41, 0.5, ['r . . . f, . r .']),
  ],

  // A reef, hushed and watery: a long, soft reverb that opens only a little with the round.
  room: REEF_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      bass: 'cello_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      pluck: 'harp',
      chime: 'vibes',
      tap: 'xylo',
    },
    shifts: { chime: -12 },
  },
};
