/**
 * Office: a bossa nova lounge in F major at 108 BPM, the lifts' music after
 * hours, with a typewriter somewhere in the next room.
 *
 * Rewritten 2026-12-08. Bossa nova is a very quiet machine with a very exact
 * rhythm: the nylon guitar plays a syncopated pattern with its thumb on the
 * bass and its fingers on the chords, the bass lands on one and the "and" of
 * two, and the rim clicks the bossa clave (x . . x . . x . . . x . . x . .)
 * under all of it, never changing.
 *
 *  - ONE tune, eight bars, played right through by the vibraphone with its
 *    motor tremolo on, late and lazy: every note a hair after where it is
 *    expected (the notes sit on the anticipated sixteenths). It opens with the
 *    first bar of Granny's theme, answers falling, comes back a third lower,
 *    climbs, and ends on the home note, F.
 *  - The tenor sax doubles it a third below for the second half, the flute an
 *    octave above in the second half. A muted trumpet has the one counter-line,
 *    in the last bar where the tune holds still.
 *  - The electric piano holds the chord, the cello-like pad swells in the second
 *    half, brushes and a chick mark beats softly, a wall clock ticks, and the
 *    typewriter, in bursts of four, taps in the first beat of every other bar
 *    with a glockenspiel ding when the carriage returns.
 *
 * Harmony: Fmaj7, Gm7, Am7, Dm7; Gm7, C7, Fmaj7, Gm7 to C7. Plain chords.
 * Line-up: guitar, bass, the clave and the vibraphone first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { LOUNGE_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The vibraphone's tune, right through, late and lazy. */
const VIBES_TUNE: Bars = [
  "5 - - 3 - - 5 - . . 1' - - - 5 .",
  "1' - - 7 - - 6 - . . 5 - - - 3 .",
  '3 - - 1 - - 3 - . . 6 - - - 3 .',
  '2 - - 3 - - 2 - . . 1 - - - . .',
  "5 - - 3 - - 5 - . . 1' - - - 3' .",
  "3' - - 2' - - 1' - . . 2' - - - 3' .",
  "2' - - 1' - - 7 - . . 6 - - - 5 .",
  "1' - - - - - - - - - - - - - - -",
];
/** What a barely-spinning vibraphone plays of it. */
const VIBES_LIGHT: Bars = [
  "5 - - - . . . . 1' - - - . . . .",
  "1' - - - . . . . 5 - - - . . . .",
  '3 - - - . . . . 6 - - - . . . .',
  '2 - - - . . . . 1 - - - . . . .',
  "5 - - - . . . . 3' - - - . . . .",
  "3' - - - . . . . 2' - - - . . . .",
  "2' - - - . . . . 5 - - - . . . .",
  "1' - - - - - - -",
];
/** The tenor waits out the first half, then doubles the tune a third below. */
const TENOR_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  "3 - - 1 - - 3 - . . 6 - - - 1' .",
  "1' - - 7 - - 6 - . . 7 - - - 1' .",
  '7 - - 6 - - 5 - . . 4 - - - 3 .',
  '6 - - - - - - - - - - - - - - -',
];
/** The flute doubles the tune in the second half. */
const FLUTE_SECOND_HALF: Bars = ['.', '.', '.', '.', ...VIBES_TUNE.slice(4)];
/** The typewriter: a burst of four in bars 1, 3, 5 and 7, the carriage returning in bars 4 and 8. */
const TYPEWRITER: Bars = [
  'x x x x . . . . . . . . . . . .',
  '.',
  'x x x x . . . . . . . . . . . .',
  '.',
  'x x x x . . . . . . . . . . . .',
  '.',
  'x x x x . . . . . . . . . . . .',
  '.',
];
/** The ding of the carriage. */
const DING: Bars = [
  '.',
  '.',
  '.',
  '. . . . . . . . c . . . . . . .',
  '.',
  '.',
  '.',
  '. . . . . . . . c . . . . . . .',
];
/** The muted trumpet's single counter-line: the last bar only, where the tune holds a note. */
const COUNTER: Bars = ['.', '.', '.', '.', '.', '.', '.', '5 - - - 3 - - - 1 - - - . . . .'];
/** The harp fills the rest at the end of bar four. */
const HARP_FILL: Bars = ['.', '.', '.', '. . . . . . . . . . . . . . a b', '.', '.', '.', '.'];

/** The bossa clave on the rim. */
const CLAVE = 'x . . x . . x . . . x . . x . .';
/** The nylon guitar: a bass note and chords on the syncopation. */
const COMP = 'z . . . . . a+b+c . . . a+b+c . . . . .';
const BASS = 'z . . . . . f . z . . . . . f .';

const LOUNGE_FILTER = { closedHz: 900, openHz: 15000 } as const;
const MOTOR = { rateHz: 5, depth: 0.4 } as const;

export const OFFICE_SCORE: Score = {
  id: 'office',
  bpm: 108,
  tonic: 'F',
  mode: 'major',
  chords: ['Fmaj7', 'Gm7', 'Am7', 'Dm7', 'Gm7', 'C7', 'Fmaj7', 'Gm7 C7'],
  swing: 0,
  fx: { fullness: LOUNGE_FILTER },

  bed: [
    line('epiano', 48, 0.1, ['a+c - - - - - - -'], true),
    line('hat_chick', 0, 0.08, ['. . . . x? . . . . . . . x? . . .']),
  ],

  seats: [
    struck('guitar', 'Nylon Guitar', 'jazz_guitar', 45, 0.7, [COMP], {
      icon: 'acoustic_guitar',
      light: ['z . . . . . . .'],
    }),
    struck('bass', 'Soft Bass', 'jazz_bass', 31, 0.75, [BASS], {
      light: ['z . . . . . . .'],
      sprayFloor: 43,
    }),
    struck('clave', 'Rim Click', 'sidestick', 0, 0.55, [CLAVE], {
      icon: 'snare_drum',
      light: ['x . . x . . . .'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 60, 1.0, VIBES_TUNE, {
      light: VIBES_LIGHT,
      tremolo: MOTOR,
      ornament: line('vibes', 72, 0.25, VIBES_TUNE),
    }),
    held('epiano', 'Electric Piano', 'epiano', 48, 0.35, ['a+b+c - - - - - - -'], {
      icon: 'electric_piano',
      light: ['a+c - - -'],
    }),
    held('tenor', 'Tenor Sax', 'tenor_sus', 60, 0.55, TENOR_THIRD, {
      light: ['.'],
    }),
    struck('typewriter', 'Typewriter', 'syn_tick', 0, 0.4, TYPEWRITER, {
      icon: 'clappers',
      light: ['x x . .'],
      with: [line('glock', 79, 0.3, DING)],
    }),
    held('flute', 'Flute', 'flute_sus', 65, 0.4, FLUTE_SECOND_HALF, {
      light: ['.'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.25, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('chick', 'Hi-hat Chick', 'hat_chick', 0, 0.3, ['. . . . x . . . . . . . x . . .'], {
      icon: 'cymbal',
      light: ['. . x .'],
    }),
    struck('harp', 'Harp', 'harp', 53, 0.3, HARP_FILL, {
      light: ['.'],
    }),
    held('trumpet', 'Muted Trumpet', 'trumpet_mute', 65, 0.4, COUNTER, {
      icon: 'trumpet',
      light: ['.'],
    }),
    struck(
      'bell',
      'Ride Bell',
      'ride_bell',
      0,
      0.25,
      ['x . . . . . . .', '.', '.', '.', 'x . . . . . . .', '.', '.', '.'],
      {
        icon: 'cymbal',
        light: ['.'],
      },
    ),
    struck('clock', 'Wall Clock', 'syn_tick', 0, 0.15, ['x . . . x . . . x . . . x . . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck('kick', 'Soft Kick', 'kick_soft', 0, 0.35, ['x . . . . . . . x . . . . . . .'], {
      icon: 'bass_drum',
      light: ['x . . .'],
    }),
    struck('ride', 'Ride', 'ride', 0, 0.18, ['x . . . x . . . x . . . x . . .'], {
      icon: 'cymbal',
      light: ['x . . .'],
    }),
    held(
      'pad',
      'Office Pad',
      'syn_pad',
      53,
      0.2,
      [
        '.',
        '.',
        '.',
        '.',
        'r+f - - - - - - -',
        'r+f - - - - - - -',
        'r+f - - - - - - -',
        'r+f - - - - - - -',
      ],
      {
        icon: 'synthesiser',
        light: ['.'],
      },
    ),
    struck('glock', 'Glockenspiel', 'glock', 79, 0.25, ['c . . . . . . .', '.'], {
      light: ['.'],
    }),
  ],

  lineup: [
    'guitar',
    'bass',
    'clave',
    'vibes',
    'epiano',
    'tenor',
    'typewriter',
    'flute',
    'shaker',
    'chick',
    'harp',
    'trumpet',
    'bell',
    'clock',
    'kick',
    'ride',
    'pad',
    'glock',
  ],

  // The last third: the ride keeps time and the typewriter runs a whole line.
  finale: [
    line('ride', 0, 0.25, ['x . x x . x x . x . x x . x x .']),
    line('syn_tick', 0, 0.25, ['.', 'x x x x x x x x . . . . . . . .']),
  ],
  // Home time: the whole lounge swings, the vibraphone doubled, the typewriter racing, the bell ringing.
  frenzy: [
    line('vibes', 60, 0.5, VIBES_TUNE),
    line('syn_tick', 0, 0.3, ['x x x x x x x x x x x x x x x x']),
    line('glock', 79, 0.3, ['c . . . . . . .', '.']),
    line('sidestick', 0, 0.4, [CLAVE]),
    line('jazz_bass', 31, 0.5, [BASS]),
    line('hat_chick', 0, 0.3, ['. . . . x . . . . . . . x . . .']),
  ],

  // A carpeted lounge: small and soft.
  room: LOUNGE_ROOM,
  palette: {
    instruments: {
      roll: 'brush_swirl',
      swell: 'cymbal_swell',
      crash: 'ride_bell',
      shimmer: 'sleighbells',
      ting: 'ride_bell',
      boom: 'kick_soft',
      thump: 'kick_soft',
      bass: 'jazz_bass',
      sustain: 'tenor_sus',
      pad: 'epiano',
      lead: 'vibes',
      pluck: 'harp',
      chime: 'glock',
      tap: 'glock',
      knock: 'marimba',
    },
  },
};
