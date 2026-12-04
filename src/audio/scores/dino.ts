/**
 * Dinosaur Valley: a stomp in E phrygian at 86 BPM, heavy and funny.
 * Phrygian is the oldest-sounding mode: a minor scale whose second note sits
 * only a half step above home, so the F major chord looms over E minor like
 * something very large coming over the hill. The tuba and the big drum go
 * BOOM ... boom-boom, the trombone lumbers through a tune made of big clumsy
 * leaps that lands on F and falls home to E, and a bassoon waddles in the
 * gaps. A clarinet raptor scurries past every fourth bar.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: tuba, low strings and trombone first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { VALLEY_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The trombone's lumbering tune, in scale degrees of E phrygian (E F G A B C D). */
const LUMBER: Bars = [
  '1 . . 1 5 . 3 .',
  '2 . . 2 6 . 4 .',
  "1 . 3 5 1' . 7 5",
  '4 . 2 . 7, . . .',
  "5 . . 5 1' . 7 .",
  "6 . . 6 2' . 1' .",
  "7 . 5 7 2' . 4' .",
  "3' . 2' 1' 1 . . .",
];

export const DINO_SCORE: Score = {
  id: 'dino',
  bpm: 86,
  tonic: 'E',
  mode: 'phrygian',
  chords: ['Em', 'F', 'Em', 'Dm', 'Em', 'F', 'G', 'Em'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.15,

  bed: [
    line('cello_sus', 40, 0.14, ['r - - -'], true),
    line('tuba_stac', 40, 0.28, ['z . . .']),
    line('shaker', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    struck('tuba', 'Big Tuba', 'tuba_stac', 40, 1.15, ['z . . . z z . .', 'z . . . z . z .'], {
      light: ['z . z .'],
      sprayFloor: 52,
    }),
    held('cellos', 'Low Strings', 'cello_sus', 40, 0.65, ['a+c - - - - - - -'], {
      icon: 'cello',
      light: ['a -'],
    }),
    struck('trombone', 'Lumbering Trombone', 'trombone_stac', 52, 0.9, LUMBER, {
      light: [
        '1 . 5 .',
        '2 . 6 .',
        "1 . 1' .",
        '4 . 7, .',
        "5 . 1' .",
        "6 . 2' .",
        "7 . 2' .",
        "3' . 1 .",
      ],
      ornament: line('trombone_stac', 40, 0.4, ['. . . . . . . r']),
    }),
    struck('bassdrum', 'Giant Drum', 'bass_drum', 0, 1.15, ['x . . . x x . .'], {
      light: ['x . x .'],
    }),
    struck(
      'bassoon',
      'Waddling Bassoon',
      'bassoon_stac',
      40,
      0.75,
      ['. z . . . f . .', '. . z . . z f .'],
      {
        light: ['. z . f'],
      },
    ),
    struck('timpani', 'Thunder Drums', 'timpani', 40, 0.9, ['r . . . . . f, f,'], {
      icon: 'bass_drum',
      light: ['r . . f,'],
    }),
    struck('toms', 'Boulder Toms', 'tom_lo', 0, 0.75, ['. . . . . . x x', '. . x . . x x x'], {
      icon: 'tom_toms',
      light: ['. . . x'],
      with: [line('tom_hi', 0, 0.5, ['.', '. . . . x . . .'])],
    }),
    held('horns', 'Low Horns', 'horn_sus', 52, 0.55, ['. . . . a+c - - -', 'b+c - - - . . . .'], {
      light: ['. . a -', 'b - . .'],
    }),
    struck('clank', 'Rock Clank', 'anvil', 0, 0.5, ['. . . . x . . .'], {
      light: ['. . x .'],
    }),
    struck(
      'raptor',
      'Raptor Clarinet',
      'clarinet_stac',
      64,
      0.55,
      ['.', '2 3 4 3 2 3 4 6 4 3 2 . . . . .', '.', '.'],
      {
        icon: 'clarinet',
        light: ['.', '2 4 2 .', '.', '.'],
      },
    ),
    struck('trumpet', 'Trumpet', 'trumpet_stac', 52, 0.6, ['. . . . . . r! .', '.'], {
      light: ['. . . r', '.'],
    }),
    struck('rattle', 'Egg Rattle', 'shaker', 0, 0.45, ['x . x x . x x .'], {
      light: ['x . x .'],
    }),
    struck(
      'ribs',
      'Rib-Cage Xylophone',
      'xylo',
      64,
      0.5,
      ['.', '.', '.', '.', '.', '.', '.', 'd c b a d c b a b a . . . . . .'],
      {
        icon: 'marimba',
        light: ['.', '.', '.', '.', '.', '.', '.', 'd b a .'],
      },
    ),
    held(
      'pterodactyl',
      'Pterodactyl Flute',
      'flute_sus',
      76,
      0.45,
      ['.', '.', '.', "7' - - - 5' - - -"],
      {
        icon: 'flute',
        light: ['.', '.', '.', "7' - 5' -"],
      },
    ),
    struck(
      'volcano',
      'Volcano Cymbal',
      'cymbal_swell',
      0,
      0.45,
      ['.', '.', '.', '.', '.', '.', 'x . . . . . . .', '.'],
      {
        icon: 'cymbal',
        light: ['.', '.', '.', '.', '.', '.', 'x . . .', '.'],
      },
    ),
    struck('contrabass', 'Double Bass', 'bass_pizz', 40, 0.7, ['z . . . . . . .'], {
      light: ['z . . .'],
    }),
    struck('tail', 'Tail Whip', 'snare', 0, 0.6, ['. . . . . . . x!'], {
      icon: 'snare_drum',
      light: ['. . . x'],
    }),
    struck('stonebell', 'Stone Bell', 'cowbell', 0, 0.4, ['x . . . . . . .', '.'], {
      light: ['x . . .', '.'],
    }),
  ],

  lineup: [
    'tuba',
    'cellos',
    'trombone',
    'bassdrum',
    'bassoon',
    'timpani',
    'toms',
    'horns',
    'clank',
    'raptor',
    'trumpet',
    'rattle',
    'ribs',
    'pterodactyl',
    'volcano',
    'contrabass',
    'tail',
    'stonebell',
  ],

  // The last third: the ground starts to shake.
  finale: [
    line('cello_pizz', 40, 0.45, ['r r f f r r f f r r t t r r f f']),
    line('timpani', 40, 0.5, ['r . r r . r r .']),
    line('bass_drum', 0, 0.45, ['x . . x . . x x']),
  ],
  // The stampede: everything in the valley running the same way at once.
  frenzy: [
    line('trombone_stac', 52, 0.55, ['r . r . r r r .', 'f . f . t . r .']),
    line('tuba_stac', 40, 0.6, ['z z . z z . z z']),
    line('tom_lo', 0, 0.45, ['x x x x x x x x x x x x x! x! x! x!']),
    line('cymbal_crash', 0, 0.35, ['x . . . . . . .']),
    line('trumpet_stac', 64, 0.45, ['. . o . . . o o']),
    line('bass_drum', 0, 0.8, ['x x . x x . x x']),
  ],

  // A wide open valley, which hands the sound back from the cliffs; the herd's own brass and drums play the set pieces.
  room: VALLEY_ROOM,
  palette: {
    instruments: {
      shimmer: 'anvil',
      ting: 'cowbell',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'tuba_stac',
      sustain: 'horn_sus',
      lead: 'trombone_stac',
    },
    shifts: { lead: -12 },
  },
};
