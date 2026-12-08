/**
 * The musicians of the mountains band: the written parts, and the lines they share.
 * Split from `mountains.ts` to keep each file short; see that file for the piece itself.
 */

import type { Bars, Part } from '../orchestra/score.types';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_THIRD_ABOVE } from './theme';

export const TUNE: Bars = [...GRANNY_THEME.slice(0, 7), "2' - - 1' 7 - 1' -"];
/** The clarinets sing it a third above in the second half. */
export const THIRDS: Bars = [
  '.',
  '.',
  '.',
  '.',
  ...GRANNY_THEME_THIRD_ABOVE.slice(4, 7),
  "4' - - 3' 2' - 3' -",
];
/** The piccolo doubles it an octave up in the second half. */
export const PICCOLO: Bars = ['.', '.', '.', '.', ...TUNE.slice(4)];

/** The accordion's left hand: the chord on two and four. */
export const PAH = ['. . a+b+c . . . a+b+c .'] as const;

/** The yodel: the held note of the phrase, then the leap up a sixth or an octave. */
export const YODEL: Bars = [
  '.',
  ". . . . . . 5 3'",
  '.',
  ". . . . 5 3' 5 5'",
  '.',
  ". . . . . . 5 3'",
  '.',
  ". . . . . . 1' 1''",
];

/** The far side of the valley: each yodel sung back one bar late. */
export const ECHO: Bars = [
  ". . . . . . 1' 1''",
  '.',
  ". . . . . . 5 3'",
  '.',
  ". . . . . . 5 5'",
  '.',
  ". . . . . . 5 3'",
  '.',
];

/** The alphorn: one long open note under each pair of bars, which is all a horn with no valves has to say. */
export const ALPHORN: Bars = [
  '1 - - - - - - -',
  '.',
  '5, - - - - - - -',
  '.',
  '1 - - - - - - -',
  '.',
  '5, - - - - - - -',
  '.',
];

export const MOUNTAINS_SEATS: readonly Part[] = [
  struck(
    'tuba',
    'Tuba',
    'tuba_stac',
    36,
    1.0,
    [
      'z . . . f . . .',
      'z . . . z . . .',
      'z . . . f . z? .',
      'z . . . f . . .',
      'z . . . f . . .',
      'z . . . z . . .',
      'z . . . f . . .',
      'z . . . z . z? .',
    ],
    { light: ['z . . .'], sprayFloor: 48 },
  ),
  held('accordion', 'Accordion', 'syn_accordion', 60, 1.2, TUNE, {
    light: PAH,
    with: [line('syn_accordion', 48, 0.5, PAH)],
    ornament: line('syn_accordion', 60, 0.35, [
      '.',
      '.',
      '.',
      ". . . . . . . . . . . . 5 6 7 1'",
      '.',
      '.',
      '.',
      ". . . . . . . . . . . . 7 1' 2' 7",
    ]),
  }),
  struck('clarinet', 'Clarinets in Thirds', 'clarinet_stac', 60, 0.6, THIRDS, {
    light: ['.', '.', '.', '.', "7 3'", "5' 1'", "1' 3'", "4' 3'"],
  }),
  held('yodel', 'Yodeller', 'syn_vox_ooh', 60, 1.0, YODEL, {
    light: ['.', ". . 5 3'", '.', ". . 5 5'", '.', ". . 5 3'", '.', ". . 1' 1''"],
  }),
  struck('snare', 'Snare', 'snare', 0, 0.6, ['x? . x . x? . x! .'], {
    light: ['. x . x'],
    spray: 'tambourine',
  }),
  struck(
    'bassdrum',
    'Bass Drum',
    'bass_drum',
    0,
    0.7,
    [
      'x! . . . x . . .',
      'x! . . . x . . .',
      'x! . . . x . . .',
      'x! . . . x . x? x?',
      'x! . . . x . . .',
      'x! . . . x . . .',
      'x! . . . x . . .',
      'x! . . . x . x? x?',
    ],
    { light: ['x . x .'] },
  ),
  held('alphorn', 'Alphorn', 'horn_sus', 48, 0.7, ALPHORN, {
    icon: 'french_horn',
    light: ['1 -', '.', '5, -', '.', '1 -', '.', '5, -', '.'],
  }),
  struck(
    'trombone',
    'Trombone',
    'trombone_stac',
    46,
    0.4,
    ['. . r . . . f .', '. . r . . . r .', '. . f . . . r .', '. . r . . . t f'],
    { light: ['. . r .'] },
  ),
  struck(
    'cowbells',
    'Tuned Cowbells',
    'glock',
    79,
    0.3,
    [
      'a . . . . . c .',
      '.',
      '. . b . . . . a',
      '.',
      'a . . . . . c .',
      '.',
      '. . b . . . . c',
      '.',
    ],
    {
      icon: 'cowbell',
      light: ['a . . .', '.', '. . . a', '.', 'a . . .', '.', '. . . a', '.'],
    },
  ),
  struck('zither', 'Zither', 'harp', 55, 0.35, ['a . b . c . b .'], { light: ['a . c .'] }),
  struck(
    'trumpet',
    'Trumpet',
    'trumpet_stac',
    62,
    0.35,
    [
      '.',
      '. . . . . . r! .',
      '.',
      '. . . . . . t f',
      '.',
      '. . . . . . r! .',
      '.',
      '. . r . f . o .',
    ],
    { light: ['.', '. . . r', '.', '. . . f', '.', '. . . r', '.', '. . . o'] },
  ),
  struck('guitar', 'Alpine Guitar', 'jazz_guitar', 43, 0.35, ['a+b+c . . . a+b+c . . .'], {
    icon: 'acoustic_guitar',
    light: ['z . . .'],
  }),
  struck('tambourine', 'Tambourine', 'tambourine', 0, 0.3, ['. x? . x . x? . x'], {
    light: ['. . x .'],
  }),
  held(
    'fiddle',
    'Fiddle',
    'violin_sus',
    55,
    0.35,
    [
      '.',
      '.',
      '.',
      '.',
      'c - - - b - - -',
      'c - - - c - - -',
      'c - - - b - - -',
      'b - - - c - - -',
    ],
    { light: ['.', '.', '.', '.', 'c -', 'c -', 'c -', 'b -'] },
  ),
  struck('piccolo', 'Piccolo', 'flute_stac', 72, 0.45, PICCOLO, {
    light: ['.', '.', '.', '.', "5' . . .", "1'' . . .", "2'' . . .", "1'' . . ."],
  }),
  held('echo', 'Voice Across the Valley', 'syn_vox_aah', 60, 0.35, ECHO, {
    icon: 'robot_singer',
    light: ECHO,
  }),
  struck(
    'clap',
    'Thigh Slappers',
    'syn_clap',
    0,
    0.3,
    ['.', '. . . . . . x x', '.', '. . x . . . x! x!'],
    { icon: 'clappers', light: ['.', '. . . x', '.', '. . . x'] },
  ),
  struck('sleigh', 'Sleigh Bells', 'sleighbells', 0, 0.25, ['x? . x? . x? . x? .'], {
    icon: 'tambourine',
    light: ['x . . .'],
  }),
];
