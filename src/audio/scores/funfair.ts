/**
 * Funfair: a carousel waltz on a steam organ, in F major at 168 beats a minute
 * in three-four, and a chord for each of the roundabout's horses.
 *
 * A fairground organ plays one thing: a waltz. So the whole band is built to
 * keep that one thing simple and unmistakable.
 *
 *  - The tune is sung right through, eight bars, by the steam organ (the
 *    calliope), a little out of tune with itself the way a real one is
 *    (`detuneCents`) and wobbling gently as its bellows breathe (`fx.wobble`).
 *    It opens with the first bar of Granny's theme (fifth, third, fifth, home
 *    octave), comes back to that bar in the fifth bar, climbs to the top note
 *    over D minor, and settles on F.
 *  - Everybody who plays a tune plays THAT tune: the glockenspiel an octave
 *    above, the xylophone with it in the second half, the clarinet a third
 *    under it in the second half, the piccolo with the one counter-melody, a
 *    flourish in the last bar where the tune holds still.
 *  - Everybody else is oom-pah-pah. The tuba and the bass drum play beat one;
 *    the trombone and the snare (with a cymbal clash) play beats two and
 *    three; the organ holds the chord underneath.
 *
 * The harmony is F, F, B flat, C seventh, F, D minor, G minor to C, F: plain
 * and bright, with no suspended chords, so a waltz is a waltz from its first
 * bar.
 *
 * Line-up: the tuba, the snare and cymbal, the calliope and the glockenspiel,
 * so four musicians are already the roundabout.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { BANDSTAND_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The tune, six eighth-notes to a bar, in scale degrees of F major. */
const WALTZ_TUNE: Bars = [
  "5 - 3 5 1' -",
  "1' - 7 6 5 -",
  '4 - 6 5 4 -',
  "2' - 1' 7 5 -",
  "5 - 3 5 1' -",
  "3' - 2' 1' 7 6",
  '4 - 2 5 - 7',
  "1' - - - - -",
];
/** What a barely-spinning organ plays of it: a note a beat. */
const WALTZ_OUTLINE: Bars = [
  "5 3 1'",
  "1' 6 5",
  '4 5 4',
  "2' 7 5",
  "5 3 1'",
  "3' 1' 6",
  '4 2 5',
  "1' - -",
];
/** The clarinet's third below the tune, from the fifth bar. */
const CLARINET_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  '3 - 1 3 6 -',
  "1' - 7 6 5 4",
  '2 - 7, 3 - 5',
  '6 - - - - -',
];
/** The piccolo has the one counter-melody, in the last bar where the tune holds still. */
const PICCOLO_FLOURISH: Bars = ['.', '.', '.', '.', '.', '.', '.', "5 3 5 1' 3' 1'"];

/** The calliope's bellows breathe. */
const BELLOWS = { cents: 9, rateHz: 0.6 } as const;
/** Shut a little with a few musicians playing, open with the whole fair. */
const FAIRGROUND = { closedHz: 1500, openHz: 16000 } as const;
/** How far out of tune the steam organ's second pipe is. */
const PIPE_CENTS = 14;

export const FUNFAIR_SCORE: Score = {
  id: 'funfair',
  bpm: 168,
  stepsPerBar: 12,
  stepsPerBeat: 4,
  tonic: 'F',
  mode: 'major',
  chords: ['F', 'F', 'Bb', 'C7', 'F', 'Dm', 'Gm C', 'F'],
  swing: 0,
  fx: { wobble: BELLOWS, fullness: FAIRGROUND },

  bed: [
    line('tuba_stac', 29, 0.18, ['z . .']),
    line('syn_organ', 53, 0.1, ['a+c'], true),
    line('triangle', 0, 0.12, ['x . .']),
  ],

  seats: [
    // ── Act one: the roundabout ─────────────────────────────────────────
    struck(
      'tuba',
      'Tuba',
      'tuba_stac',
      29,
      1.0,
      ['z . .', 'z . .', 'z . .', 'z . .', 'z . .', 'z . .', 'z . z', 'z . .'],
      {
        light: ['z . .'],
        sprayFloor: 41,
      },
    ),
    struck('snare', 'Snare & Cymbal', 'snare', 0, 0.45, ['. x x'], {
      light: ['. . x'],
      with: [line('cymbal_crash', 0, 0.22, ['. x? .'])],
      spray: 'tambourine',
    }),
    held('calliope', 'Steam Organ', 'syn_calliope', 65, 1.3, WALTZ_TUNE, {
      icon: 'organ',
      light: WALTZ_OUTLINE,
      detuneCents: PIPE_CENTS,
      ornament: line('syn_calliope', 53, 0.45, WALTZ_TUNE, true),
    }),
    struck('glock', 'Glockenspiel', 'glock', 77, 0.4, WALTZ_TUNE, {
      light: WALTZ_OUTLINE,
    }),

    // ── The fair fills up ───────────────────────────────────────────────
    struck('pah', 'Euphonium', 'trombone_stac', 50, 0.7, ['. a+c a+c'], {
      icon: 'euphonium',
      light: ['. . a+c'],
    }),
    held('organ', 'Fairground Organ', 'organ', 53, 0.5, ['a+b+c a+b+c'], {
      light: ['b -'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 65, 0.6, CLARINET_THIRD, {
      light: ['.', '.', '.', '.', '3 1 3', "1' 7 6", '2 3 5', '6 - -'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 38, 0.55, ['r . f'], {
      light: ['r . .'],
    }),
    struck('xylo', 'Xylophone', 'xylo', 65, 0.5, ['.', '.', '.', '.', ...WALTZ_TUNE.slice(4)], {
      light: ['.', '.', '.', '.', "5 3 1'", "3' 1' 6", '4 2 5', "1' - -"],
    }),
    held('piccolo', 'Piccolo', 'flute_stac', 77, 0.6, PICCOLO_FLOURISH, {
      light: ['.', '.', '.', '.', '.', '.', '.', "5 - 1'"],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 0.8, ['x . .'], {
      light: ['x . .'],
    }),
    struck(
      'trumpet',
      'Trumpet',
      'trumpet_stac',
      62,
      0.5,
      ['.', '.', '.', 'r . .', '.', '.', '.', 'r . .'],
      {
        light: ['.', '.', '.', 'r . .', '.', '.', '.', 'r . .'],
      },
    ),
    held(
      'horn',
      'French Horn',
      'horn_sus',
      50,
      0.45,
      ['b - -', 'b - -', 'c - -', 'c - -', 'b - -', 'b - -', 'b - c', 'b - -'],
      {
        light: ['b - -'],
      },
    ),
    struck('triangle', 'Triangle', 'triangle', 0, 0.4, ['x . .'], {
      light: ['x . .'],
    }),
    struck('harp', 'Harp', 'harp', 53, 0.4, ['r f o'], {
      light: ['r . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.35, ['. . x?', 'x? . x?'], {
      light: ['. . x'],
    }),
  ],

  lineup: [
    'tuba',
    'snare',
    'calliope',
    'glock',
    'pah',
    'organ',
    'clarinet',
    'bassoon',
    'xylo',
    'piccolo',
    'bassdrum',
    'trumpet',
    'horn',
    'triangle',
    'harp',
    'tambourine',
  ],

  // The last third: the strings of the roundabout break into a skipping waltz figure and the timpani beats the first count.
  finale: [
    line('violin_spic', 65, 0.4, ['a c b c a c']),
    line('timpani', 41, 0.5, ['r . .']),
    line('sleighbells', 0, 0.3, ['. x x']),
  ],
  // The ride at full speed: the organ spins the opening of the tune twice a bar over the whole fair.
  frenzy: [
    line('syn_calliope', 65, 0.7, ["5 3 5 1' 5 3 5 1' 3' 1' 5 3"], true),
    line('glock', 77, 0.34, ['a b c d c b']),
    line('snare', 0, 0.4, ['x! x x x! x x']),
    line('bass_drum', 0, 0.8, ['x . x']),
    line('cymbal_crash', 0, 0.3, ['x . .']),
    line('timpani', 41, 0.55, ['r . f']),
  ],

  // An open bandstand; the fair's own band plays the set pieces.
  room: BANDSTAND_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'tambourine',
      ting: 'triangle',
      boom: 'tuba_stac',
      bass: 'tuba_stac',
      sustain: 'trombone_sus',
      pad: 'horn_sus',
      lead: 'syn_calliope',
      pluck: 'marimba',
      chime: 'glock',
      tap: 'xylo',
      knock: 'marimba',
    },
    shifts: { pad: -12 },
  },
};
