/**
 * Beach: reggae in B flat major at 84 BPM, played "one drop": nothing lands
 * on beat one. The kick and the rim wait for beat three, the bass leaves the
 * downbeat empty and sings between the beats, the guitar chops the off-beats
 * (the skank), the organ bubbles in the gaps, and the vibraphone plays a
 * lazy tune that never starts on the beat. The space is the style: this is
 * the one band that plays less to say more.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, skank guitar and vibraphone first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { LAGOON_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The vibraphone's tune, in scale degrees of B flat major: every phrase starts off the beat. */
const LAZY_TUNE: Bars = [
  '. 3 . 5 . 6 5 .',
  ". 4 . 6 . 1' 6 .",
  '. 5 . 3 5 . 3 1',
  '2 - - - . . . .',
  ". 6 . 1' . 2' 1' .",
  '. 6 . 4 6 . 4 3',
  '. 2 . 5 . 7 5 .',
  "1' . . 5 3 . 1 .",
];

/** The melodica answers the two long notes that end each half of the tune. */
const MELODICA_ANSWER: Bars = ['.', '.', '.', '. . 5 - 6 5 3 -', '.', '.', '.', ". . 3 - 5 - 1' -"];

export const BEACH_SCORE: Score = {
  id: 'beach',
  bpm: 84,
  tonic: 'Bb',
  mode: 'major',
  chords: ['Bb', 'Eb', 'Bb', 'F', 'Gm', 'Eb', 'F', 'Bb'],
  swing: 0,

  bed: [
    line('organ', 58, 0.12, ['. a+c . .'], true),
    line('ebass', 34, 0.3, ['. . r .']),
    line('shaker', 0, 0.12, ['x? x x? x']),
  ],

  seats: [
    struck('bass', 'Bass Guitar', 'ebass', 34, 0.95, ['. . r r . f . r', '. r . r f . t .'], {
      light: ['. . r . . . r .'],
      sprayFloor: 46,
    }),
    struck(
      'skank',
      'Skank Guitar',
      'jazz_guitar',
      58,
      0.6,
      ['. a+b+c . a+b+c? . a+b+c . a+b+c', '. a+b+c . a+b+c . a+b+c a+b+c? a+b+c'],
      {
        icon: 'electric_guitar',
        light: ['. a+b+c . a+b+c'],
      },
    ),
    struck('vibes', 'Vibraphone', 'vibes', 70, 0.8, LAZY_TUNE, {
      light: [
        '. 3 . 6',
        ". 4 . 1'",
        '. 5 5 .',
        '2 . . .',
        ". 6 . 2'",
        '. 6 6 .',
        '. 2 . 7',
        "1' . 3 .",
      ],
      ornament: line('vibes', 82, 0.3, ['. . . . . . . c']),
    }),
    struck('drop', 'One-Drop Drum', 'kick', 0, 1.1, ['. . . . x . . .'], {
      icon: 'drum_kit',
      light: ['. . x .'],
      with: [line('rimshot', 0, 0.5, ['. . . . x . . x?'])],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.45, ['x x! x x! x x! x x!'], {
      light: ['. x . x'],
    }),
    struck(
      'bubble',
      'Bubble Organ',
      'organ',
      58,
      0.45,
      ['. a+c a+c . . a+c a+c . . a+c a+c . . a+c a+c .'],
      {
        light: ['. a+c . a+c'],
      },
    ),
    struck('congas', 'Hand Drums', 'conga', 0, 0.65, ['x . x? . x x . x?'], {
      light: ['x . . x'],
    }),
    struck('pans', 'Steel Pan', 'marimba', 58, 0.55, ['a . c . b . c a . c . b . c . .'], {
      light: ['a . b .'],
    }),
    held('melodica', 'Melodica', 'clarinet_sus', 70, 0.55, MELODICA_ANSWER, {
      light: ['.', '.', '.', '. . 5 -', '.', '.', '.', '. . 3 -'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      46,
      0.55,
      ['.', '. . . . . r+f . r+f', '.', '. . . . r+f . . .'],
      {
        light: ['.', '. . . r'],
      },
    ),
    struck(
      'trumpet',
      'Muted Trumpet',
      'trumpet_mute',
      58,
      0.5,
      ['.', '. . . . . c . c', '.', '. . . . c . . .'],
      {
        light: ['.', '. . . c'],
      },
    ),
    struck('shaker', 'Shaker', 'shaker', 0, 0.45, ['x x? x? x x x? x? x x x? x? x x x? x? x'], {
      light: ['x . x .'],
    }),
    struck(
      'fills',
      'Timbales',
      'tom_hi',
      0,
      0.6,
      ['.', '.', '.', '. . . . . . x x', '.', '.', '.', '. . . . x . x x'],
      {
        icon: 'tom_toms',
        light: ['.', '.', '.', '. . . x'],
        with: [line('tom_lo', 0, 0.5, ['.', '.', '.', '.', '.', '.', '.', '. . . . . x . .'])],
      },
    ),
    held(
      'flute',
      'Flute',
      'flute_sus',
      70,
      0.45,
      [
        '5 - - - - - - -',
        '6 - - - - - - -',
        '5 - - - - - - -',
        "7 - - - 2' - - -",
        "1' - - - - - - -",
        '6 - - - - - - -',
        '7 - - - 5 - - -',
        '5 - - - - - - -',
      ],
      {
        light: ['5 -', '6 -', '5 -', '7 -', "1' -", '6 -', '7 -', '5 -'],
      },
    ),
    struck('ukulele', 'Ukulele', 'harp', 58, 0.5, ['a . c a . c b .'], {
      icon: 'acoustic_guitar',
      light: ['a . c .'],
    }),
    struck('piano', 'Piano', 'piano', 70, 0.4, ['. a+c . . . a+c . a+c'], {
      light: ['. a+c . .'],
    }),
    struck('shells', 'Shell Chimes', 'sleighbells', 0, 0.35, ['. . . . . . x? .', '.'], {
      icon: 'tambourine',
      light: ['. . . x', '.'],
    }),
    struck('surf', 'Surf', 'cymbal_swell', 0, 0.45, ['.', '.', '.', 'x . . . . . . .'], {
      icon: 'cymbal',
      light: ['.', '.', '.', 'x . . .'],
    }),
  ],

  lineup: [
    'bass',
    'skank',
    'vibes',
    'drop',
    'hats',
    'bubble',
    'congas',
    'pans',
    'melodica',
    'trombone',
    'trumpet',
    'shaker',
    'fills',
    'flute',
    'ukulele',
    'piano',
    'shells',
    'surf',
  ],

  // The last third: the steel pan rolls and the hand drums double up.
  finale: [
    line('marimba', 70, 0.4, ['a a c c b b c c a a c c d d c c']),
    line('conga', 0, 0.4, ['x x? x x x? x x x?']),
    line('hat_open', 0, 0.2, ['. x . x . x . x']),
  ],
  // Carnival: the horns play the skank, the pans run and the kick finally lands on every beat.
  frenzy: [
    line('trumpet_stac', 58, 0.5, ['. a+c . a+c . a+c a+c .']),
    line('marimba', 70, 0.4, ["1 3 5 1' 5 3 5 1' 2' 1' 6 5 6 5 3 1"]),
    line('snare_kit', 0, 0.4, ['. . x . . x x . . . x . x x x x']),
    line('kick', 0, 0.8, ['x . x . x . x .']),
    line('conga', 0, 0.45, ['x x? x x x? x x x? x x? x x x? x x x']),
  ],

  // A lagoon under open sky: a little reverb off the water, bright from the start.
  room: LAGOON_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'ride',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      bass: 'ebass',
      sustain: 'clarinet_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      pluck: 'harp',
      chime: 'vibes',
    },
    shifts: { chime: -12 },
  },
};
