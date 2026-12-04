/**
 * Bowling Alley: fifties rock and roll in G major at 140 BPM, shuffled.
 * The form is a blues squeezed into eight bars (G, G, C, G, D7, C, G, D7).
 * The bass walks the boogie line (root, third, fifth, sixth, up to the
 * octave and back), the piano hammers the chord on every swung eighth, and
 * the sax honks a riff the way rock and roll does: the same shape played
 * over G, moved up over C, then two bars of one stubborn repeated note
 * over the turnaround. Hands clap on two and four. At the end of the form
 * a bowling ball rolls down the toms and the pins go over on the downbeat.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, piano and sax first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { ALLEY_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** Triplet swing: a shuffle, the off-beat eighth two-thirds of the way through the beat. */
const SHUFFLE = 1 / 6;

/** The boogie bass, written out through the whole form in scale degrees of G major. */
const BOOGIE: Bars = [
  "1 3 5 6 1' 6 5 3",
  "1 3 5 6 1' 6 5 3",
  "4 6 1' 2' 4' 2' 1' 6",
  "1 3 5 6 1' 6 5 3",
  "5 7 2' 3' 5' 3' 2' 7",
  "4 6 1' 2' 4' 2' 1' 6",
  "1 3 5 6 1' 6 5 3",
  "5 7 2' 4' 3' 2' 7 5",
];

/** The sax riff: one shape over G, the same shape over C, then honks. */
const HONK: Bars = [
  '1 . 3 5 6 5 3 .',
  "1 . 3 5 6 . 1' .",
  "4 . 6 1' 2' 1' 6 .",
  '5 . 3 1 . . . .',
  "2' 2' . 2' 2' . 7 5",
  "1' 1' . 1' 1' . 6 4",
  '1 . 3 5 6 5 3 1',
  "5 . . . . 5 7 2'",
];

export const BOWLING_SCORE: Score = {
  id: 'bowling',
  bpm: 140,
  tonic: 'G',
  mode: 'major',
  chords: ['G', 'G', 'C', 'G', 'D7', 'C', 'G', 'D7'],
  swing: SHUFFLE,

  bed: [
    line('jazz_bass', 31, 0.28, ['r . f .']),
    line('piano', 55, 0.1, ['. a+c . a+c']),
    line('hat_closed', 0, 0.12, ['x x? x x?']),
  ],

  seats: [
    struck('bass', 'Boogie Bass', 'jazz_bass', 31, 0.9, BOOGIE, {
      light: [
        '1 . 5 .',
        '1 . 5 .',
        "4 . 1' .",
        '1 . 5 .',
        "5 . 2' .",
        "4 . 1' .",
        '1 . 5 .',
        "5 . 2' .",
      ],
      sprayFloor: 43,
    }),
    struck(
      'piano',
      'Rock and Roll Piano',
      'piano',
      67,
      0.65,
      ['a+b+c a+b+c a+b+c a+b+c a+b+c a+b+c a+b+c a+b+c'],
      {
        light: ['a+b+c . a+b+c .'],
        ornament: line('piano', 79, 0.3, ['. . . . . . d d']),
      },
    ),
    struck('sax', 'Honking Sax', 'tenor_stac', 55, 0.85, HONK, {
      icon: 'saxophone',
      light: [
        '1 . 5 .',
        "1 . 1' .",
        "4 . 2' .",
        '5 . 1 .',
        "2' . 2' .",
        "1' . 1' .",
        '1 . 6 .',
        '5 . . 5',
      ],
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.8, ['. . x . . . x .', '. . x . . x x .'], {
      light: ['. x . x'],
    }),
    struck('snare', 'Snare Drum', 'snare_kit', 0, 0.8, ['. x? x . . x? x x?'], {
      icon: 'snare_drum',
      light: ['. x . x'],
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1, ['x . . x? x . . .'], {
      icon: 'bass_drum',
      light: ['x . x .'],
    }),
    struck('ride', 'Ride Cymbal', 'ride', 0, 0.45, ['x x! x x x x! x x'], {
      icon: 'cymbal',
      light: ['x . x .'],
    }),
    struck(
      'guitar',
      'Rock and Roll Guitar',
      'jazz_guitar',
      43,
      0.55,
      ['r+f r+f r+s r+f r+f r+f r+s r+f'],
      {
        icon: 'electric_guitar',
        drive: 0.2,
        light: ['r+f . r+s .'],
      },
    ),
    struck(
      'trumpet',
      'Trumpets',
      'trumpet_stac',
      67,
      0.55,
      ['. . . . . . a+c .', '. . . . a+c . a+c .'],
      {
        light: ['. . . a+c', '. . a+c .'],
      },
    ),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      43,
      0.55,
      ['r . . . . . . .', 'r . . r . . . .'],
      {
        light: ['r . . .'],
      },
    ),
    held('doowop', 'Doo-Wop Horns', 'horn_sus', 55, 0.45, ['a - - - b - - -'], {
      icon: 'french_horn',
      light: ['a - b -'],
    }),
    struck('jukebox', 'Jukebox Bells', 'glock', 79, 0.4, ['.', '. . . . . . . c', '.', '.'], {
      icon: 'glockenspiel',
      light: ['.', '. . . c', '.', '.'],
    }),
    struck(
      'ball',
      'Rolling Ball',
      'tom_lo',
      0,
      0.6,
      ['.', '.', '.', '.', '.', '.', '.', 'x? x? x? x? x x x x x x x x x! x! x! x!'],
      {
        icon: 'tom_toms',
        light: ['.', '.', '.', '.', '.', '.', '.', 'x x x x'],
      },
    ),
    struck(
      'pins',
      'Crashing Pins',
      'cymbal_crash',
      0,
      0.5,
      ['x . . . . . . .', '.', '.', '.', '.', '.', '.', '.'],
      {
        icon: 'cymbal',
        light: ['x . . .', '.', '.', '.', '.', '.', '.', '.'],
      },
    ),
    struck(
      'strike',
      'Tumbling Pins',
      'claves',
      0,
      0.5,
      ['x x x x . . . .', '.', '.', '.', '.', '.', '.', '.'],
      {
        icon: 'clappers',
        light: ['x x . .', '.', '.', '.', '.', '.', '.', '.'],
      },
    ),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. . x x . . x x'], {
      light: ['. x . x'],
    }),
    struck(
      'straw',
      'Milkshake Flute',
      'flute_stac',
      79,
      0.45,
      ['.', '.', '.', ". . . . 5 6 1' ."],
      {
        icon: 'flute',
        light: ['.', '.', '.', '. . 5 .'],
      },
    ),
    struck(
      'gliss',
      'Piano Slide',
      'piano',
      79,
      0.45,
      ['.', '.', '.', '.', '.', '.', '.', "1' 7 6 5 4 3 2 1 . . . . . . . ."],
      {
        icon: 'piano',
        light: ['.', '.', '.', '.', '.', '.', '.', "1' 5 1 ."],
      },
    ),
  ],

  lineup: [
    'bass',
    'piano',
    'sax',
    'claps',
    'snare',
    'kick',
    'ride',
    'guitar',
    'trumpet',
    'trombone',
    'doowop',
    'jukebox',
    'ball',
    'pins',
    'strike',
    'tambourine',
    'straw',
    'gliss',
  ],

  // The last third: the last frame.
  finale: [
    line('piano', 79, 0.35, ['d d . d d . d d']),
    line('tenor_stac', 55, 0.4, ['r . r r . r r .']),
    line('snare_kit', 0, 0.35, ['. . x . . x x x']),
  ],
  // STRIKE: the piano pounds, the sax screams on the high note and the horns punch every bar.
  frenzy: [
    line('piano', 79, 0.4, ['a+c a+c . a+c a+c . a+c a+c']),
    line('tenor_stac', 55, 0.5, ['o . o o . o o .', 'f . f f . f t r']),
    line('trumpet_stac', 67, 0.5, ['. . a+c . . . a+c a+c']),
    line('snare_kit', 0, 0.4, ['. . x . x . x x']),
    line('kick', 0, 0.8, ['x . x . x . x .']),
    line('tom_lo', 0, 0.4, ['x . . x . x x .']),
  ],

  // A big hard-walled alley, bright and a little boomy; the band's own kit, keys and sax play the set pieces.
  room: ALLEY_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'jazz_bass',
      sustain: 'trombone_sus',
      lead: 'tenor_stac',
      pluck: 'piano',
      chime: 'vibes',
    },
    shifts: { lead: -12, pluck: -12, chime: -12 },
  },
};
