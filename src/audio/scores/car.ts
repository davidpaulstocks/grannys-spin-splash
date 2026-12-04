/**
 * In the Car: road-trip funk in G dorian at 104 BPM. Dorian is funk's home
 * key: minor, but with a bright sixth, so the vamp can rock between G minor
 * seventh and a major C7 for ever without settling. Everything is
 * sixteenth notes and gaps: the bass lands hard on the one and then dodges
 * the beat, the clavinet scratches a pattern that fits between the bass
 * notes, the kick and snare leave holes for each other, and the trumpets
 * play a riff that steps down bar by bar through the second half. Two
 * trombones go beep-beep at the end of every other bar.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, electric piano and trumpets first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CABIN_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The trumpet riff, in scale degrees of G dorian (G A Bb C D E F): bars five to seven are one shape stepping down. */
const ROAD_RIFF: Bars = [
  '5 . 7 5 . 4 5 .',
  "6 . 1' 6 . 5 6 .",
  "5 . 7 1' . 7 5 .",
  "4 . . 4 6 . 1' .",
  '7 . 5 3 . 5 7 .',
  '6 . 4 2 . 4 6 .',
  '5 . 3 1 . 3 5 7',
  "1' . . . 6 . 4 .",
];

export const CAR_SCORE: Score = {
  id: 'car',
  bpm: 104,
  tonic: 'G',
  mode: 'dorian',
  chords: ['Gm7', 'C7', 'Gm7', 'C7', 'Bbmaj7', 'Am7', 'Gm7', 'C7'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.1,

  bed: [
    line('ebass', 31, 0.28, ['r . . .']),
    line('epiano', 55, 0.1, ['. a+c . .']),
    line('hat_closed', 0, 0.12, ['x? x x? x']),
  ],

  seats: [
    struck('bass', 'Slap Bass', 'ebass', 31, 0.95, ['r . . r . . o . . r . o . . r t'], {
      icon: 'bass_guitar',
      light: ['r . . . . . o .'],
      sprayFloor: 43,
    }),
    struck(
      'rhodes',
      'Electric Piano',
      'epiano',
      55,
      0.6,
      ['a+b+c . . . . . a+b+c . . a+b+c . . . . . .'],
      {
        light: ['a+b+c . . a+b+c'],
      },
    ),
    struck('trumpet', 'Trumpets', 'trumpet_stac', 67, 0.85, ROAD_RIFF, {
      light: [
        '5 . 5 .',
        '6 . 6 .',
        "5 . 1' .",
        '4 . 6 .',
        '7 . 3 .',
        '6 . 2 .',
        '5 . 1 .',
        "1' . 6 .",
      ],
      ornament: line('trumpet_stac', 79, 0.3, ['. . . . . . . a']),
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1.05, ['x . . . . . x . . x . . . . . .'], {
      icon: 'bass_drum',
      light: ['x . . .'],
    }),
    struck('snare', 'Snare Drum', 'snare_kit', 0, 0.85, ['. . . . x . . x? . x? . . x . . x?'], {
      icon: 'snare_drum',
      light: ['. x . x'],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.45, ['x x? x x? x x? x x? x x? x x? x x? x! x?'], {
      light: ['x . x .'],
      with: [line('hat_open', 0, 0.3, ['. . . . . . . . . . . . . . x .'])],
    }),
    struck('clav', 'Clavinet', 'clav', 55, 0.6, ['a . a a . a . a a . a . a a . a'], {
      light: ['a . a .'],
    }),
    struck('wah', 'Wah Guitar', 'jazz_guitar', 55, 0.5, ['. a+c . . a+c? . a+c .'], {
      icon: 'electric_guitar',
      drive: 0.15,
      light: ['. a+c . a+c'],
    }),
    struck('congas', 'Congas', 'conga', 0, 0.55, ['x? . x x? . x . x'], {
      light: ['. x . x'],
    }),
    struck('horns', 'Car Horns', 'trombone_stac', 43, 0.6, ['. . . . . . r+f r+f', '.'], {
      icon: 'trombone',
      light: ['. . . r+f', '.'],
    }),
    struck(
      'sax',
      'Tenor Sax',
      'tenor_stac',
      55,
      0.55,
      ['.', '.', '.', '. . . . . c b a', '.', '.', '.', '. . . . a . c .'],
      {
        icon: 'saxophone',
        light: ['.', '.', '.', '. . . c'],
      },
    ),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.45, ['x . . x . x . .'], {
      light: ['x . . x'],
    }),
    struck(
      'flute',
      'Whistling Flute',
      'flute_stac',
      79,
      0.5,
      [
        '.',
        '.',
        '.',
        '.',
        '7 . 5 3 . 5 7 .',
        '6 . 4 2 . 4 6 .',
        '5 . 3 1 . 3 5 7',
        "1' . . . 6 . 4 .",
      ],
      {
        icon: 'flute',
        light: ['.', '.', '.', '.', '7 . 3 .', '6 . 2 .', '5 . 1 .', "1' . 6 ."],
      },
    ),
    struck('radio', 'Car Radio', 'vibes', 67, 0.45, ['.', '. . . . . c d c', '.', '.'], {
      icon: 'vibraphone',
      light: ['.', '. . . c', '.', '.'],
    }),
    held(
      'trombone',
      'Slide Trombone',
      'trombone_sus',
      43,
      0.45,
      ['. . . . . . r -', 'f - - - . . . .'],
      {
        light: ['. . . r', 'f - . .'],
      },
    ),
    struck('engine', 'Engine Bassoon', 'bassoon_stac', 43, 0.5, ['r . r . r . r r'], {
      icon: 'bassoon',
      light: ['r . r .'],
    }),
    struck(
      'toms',
      'Tom-Toms',
      'tom_hi',
      0,
      0.55,
      ['.', '.', '.', '.', '.', '.', '.', '. . . . . . . . x x . x x . . .'],
      {
        icon: 'tom_toms',
        light: ['.', '.', '.', '.', '.', '.', '.', '. . x .'],
        with: [
          line('tom_lo', 0, 0.5, [
            '.',
            '.',
            '.',
            '.',
            '.',
            '.',
            '.',
            '. . . . . . . . . . . . . . x x',
          ]),
        ],
      },
    ),
    struck(
      'crash',
      'Crash Cymbal',
      'crash',
      0,
      0.45,
      ['x . . . . . . .', '.', '.', '.', '.', '.', '.', '.'],
      {
        icon: 'cymbal',
        light: ['x . . .', '.', '.', '.', '.', '.', '.', '.'],
      },
    ),
  ],

  lineup: [
    'bass',
    'rhodes',
    'trumpet',
    'kick',
    'snare',
    'hats',
    'clav',
    'wah',
    'congas',
    'horns',
    'sax',
    'cowbell',
    'flute',
    'radio',
    'trombone',
    'engine',
    'toms',
    'crash',
  ],

  // The last third: nearly there.
  finale: [
    line('clav', 55, 0.4, ['a a . a a . a a a . a a . a a .']),
    line('ebass', 31, 0.5, ['r . o . r o . o']),
    line('hat_open', 0, 0.25, ['. x . . . x . x']),
  ],
  // The open road: windows down, every horn in the band.
  frenzy: [
    line('trumpet_stac', 67, 0.55, ['o . . o . o . .', 'o . o . o o . .']),
    line('trombone_stac', 43, 0.5, ['r+f r+f . . r+f r+f . .']),
    line('clav', 55, 0.4, ['a+c . a+c a+c . a+c . a+c a+c . a+c . a+c a+c . a+c']),
    line('snare_kit', 0, 0.4, ['. . x . . x . x . . x . x . x x']),
    line('kick', 0, 0.8, ['x . . x . . x . x . . x . . x .']),
    line('ebass', 31, 0.5, ['r . r o . r o .']),
  ],

  // The inside of a car: tiny, nearly dry and bright from the first second; the band's own kit and keys play the set pieces.
  room: CABIN_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'trombone_sus',
      pluck: 'epiano',
      chime: 'vibes',
      tap: 'epiano',
      knock: 'clav',
    },
    shifts: { chime: -12, pluck: -12, tap: -24 },
  },
};
