/**
 * The musicians of the dino band: the written parts, and the lines they share.
 * Split from `dino.ts` to keep each file short; see that file for the piece itself.
 */

import type { Bars, Part } from '../orchestra/score.types';
import { held, line, struck } from './shared';

export const BONES: Bars = [
  '5 . 3 5',
  "1' . 5 .",
  '7 . 6 5',
  "2' . 5 .",
  '5 . 3 5',
  "1' . 3' .",
  "2' . 7 6",
  '5 . 3 1',
];

/** What the bones play barely spinning: the first note of each bar. */
export const BONES_LIGHT: Bars = [
  '5 . . .',
  "1' . . .",
  '7 . . .',
  "2' . . .",
  '5 . . .',
  "1' . . .",
  "2' . . .",
  '5 . . 1',
];

/** The raptor scurries past on the fourth bar and again on the eighth. */
export const RAPTOR: Bars = ['.', '. . . 2', '.', '.', '.', '. . . 4', '.', '.'];

/** The horn joins in the second half, singing the tune an octave below the bones. */
export const HORN_TUNE: Bars = ['.', '.', '.', '.', ...BONES.slice(4)];

/** The pterodactyl: a short screech where the tune holds still (the last beat of bars four and six). */
export const SCREECH: Bars = ['.', '.', '.', ". . . 7'", '.', ". . . 5'", '.', '.'];

export const DINO_SEATS: readonly Part[] = [
  struck(
    'tuba',
    'Big Tuba',
    'tuba_stac',
    38,
    1.1,
    [
      'z . . . . . . . z . . . . . . .',
      'z . . . . . . . z . . . . . f? .',
      'z . . . . . . . z . . . . . . .',
      'z . . . . . . . z . z? . f . . .',
      'z . . . . . . . z . . . . . . .',
      'z . . . . . . . z . . . . . f? .',
      'z . . . z . . . z . . . f . . .',
      'z . . . . . . . z . . . z . . .',
    ],
    {
      light: ['z . . .'],
      ornament: line('bass_pizz', 28, 0.5, ['z . . . . . . . z . . . . . . .']),
      sprayFloor: 50,
    },
  ),
  struck(
    'stomp',
    'Giant Drum',
    'syn_kick_808',
    0,
    1.2,
    [
      'x! . . . . . . . x? . . . . . . .',
      'x! . . . . . . . x? . . . . . . .',
      'x! . . . . . . . x? . . . . . . .',
      'x! . . . . . . . x? . . . . . x? x?',
      'x! . . . . . . . x? . . . . . . .',
      'x! . . . . . . . x? . . . . . . .',
      'x! . . . . . . . x? . . . x? . . .',
      'x! . . . . . . . x? . . . x? . x? x?',
    ],
    {
      icon: 'bass_drum',
      light: ['x . . .'],
      with: [line('bass_drum', 0, 0.8, ['x . . . . . . . x . . . . . . .'])],
      spray: 'syn_tom',
    },
  ),
  struck('bones', 'Bone Xylophone', 'xylo', 64, 1.2, BONES, {
    icon: 'marimba',
    light: BONES_LIGHT,
    ornament: line('marimba', 52, 0.45, BONES),
  }),
  held(
    'trombones',
    'Low Trombones',
    'trombone_sus',
    38,
    0.85,
    [
      'r+f - - - - - - -',
      'r+f - - - - - - -',
      'r+f - - - - - - -',
      'r+f - - - . . r+f -',
      'r+f - - - - - - -',
      'r+f - - - - - - -',
      'r+f - - - r+f - - -',
      'r+f - - - r+f - - -',
    ],
    { icon: 'trombone', light: ['r -'] },
  ),
  held(
    'cellos',
    'Deep Strings',
    'cello_sus',
    38,
    0.6,
    [
      'r - - - - - - -',
      'r - - - - - f -',
      'r - - - - - - -',
      'r - - - r - f -',
      'r - - - - - - -',
      'r - - - - - - -',
      'r - - - f - - -',
      'r - - - r - - -',
    ],
    { light: ['r -'] },
  ),
  struck(
    'bassoon',
    'Waddling Bassoon',
    'bassoon_stac',
    40,
    0.7,
    [
      '. . . z . . . .',
      '. . . z . . f .',
      '. . . z . . . .',
      '. . . z . . z f',
      '. . . z . . . .',
      '. . . z . . . .',
      '. . . z . . z .',
      '. . . z . . f z',
    ],
    { light: ['. . . z'] },
  ),
  struck(
    'timpani',
    'Thunder Drums',
    'timpani',
    30,
    0.8,
    [
      '. . . . . . . . . . . . r . . .',
      '. . . . . . . . . . . . r . . .',
      '. . . . . . . . . . . . r . . .',
      '. . . . . . . . . . . . r . f, .',
      '. . . . . . . . . . . . r . . .',
      '. . . . . . . . . . . . r . . .',
      '. . . . . . . . . . . . r . . r',
      '. . . . . . . . . . . . r f, r f,',
    ],
    { icon: 'bass_drum', light: ['. . . r'] },
  ),
  held('horn', 'Valley Horn', 'horn_sus', 52, 0.7, HORN_TUNE, {
    icon: 'french_horn',
    light: ['.', '.', '.', '.', '5 -', "1' -", "2' -", '5 -'],
  }),
  struck(
    'toms',
    'Boulder Toms',
    'tom_lo',
    0,
    0.55,
    [
      '. . . . . . . . . . . . x? . . .',
      '. . . . . . . . . . . . x? . x? .',
      '. . . . . . . . . . . . x? . . .',
      '. . . . . . . . . . x? . x . x x!',
      '. . . . . . . . . . . . x? . . .',
      '. . . . . . . . . . . . x? . x? .',
      '. . . . . . . . . . . . x . x? x',
      '. . . . . . . . x? . x? . x . x! x!',
    ],
    {
      icon: 'tom_toms',
      light: ['. . . x'],
      with: [
        line('tom_hi', 0, 0.5, ['.', '. . . . x? . . .', '.', '. . . . . . . . . . x? . . . . .']),
      ],
    },
  ),
  struck(
    'clank',
    'Rock Clank',
    'anvil',
    0,
    0.3,
    ['.', '. . . . . . . . . . . . x . . .', '.', '. . . . . . . . . . . . x . . x?'],
    { light: ['.', '. . . x', '.', '. . . x'] },
  ),
  struck('raptor', 'Raptor Clarinet', 'clarinet_stac', 64, 0.45, RAPTOR, {
    icon: 'clarinet',
    light: ['.', '.', '.', '2 4 2 .', '.', '.', '.', '4 3 2 .'],
  }),
  struck(
    'contrabass',
    'Double Bass',
    'bass_pizz',
    28,
    0.7,
    [
      'z . . . . . . . . . z . . . . .',
      'z . . . . . . . . . . . f . . .',
      'z . . . . . . . . . z . . . . .',
      'z . . . . . . . . . . . z . f .',
      'z . . . . . . . . . z . . . . .',
      'z . . . . . . . . . . . f . . .',
      'z . . . z . . . . . z . . . f .',
      'z . . . . . . . z . . . z . f z',
    ],
    { light: ['z . . .'] },
  ),
  struck(
    'rattle',
    'Egg Rattle',
    'shaker',
    0,
    0.3,
    ['x? . . . x? . . . x? . . . x? . x? .', 'x? . . . x? . . . x? . . . x? . . x?'],
    { light: ['x . . .'] },
  ),
  held('pterodactyl', 'Pterodactyl', 'syn_theremin', 64, 0.4, SCREECH, {
    light: SCREECH,
  }),
  struck(
    'roar',
    'Roar',
    'syn_zap',
    0,
    0.5,
    [
      '.',
      '.',
      '.',
      '. . . . . . . . . . . . x . . .',
      '.',
      '.',
      '.',
      '. . . . . . . . x . . . . . . .',
    ],
    { icon: 'speaking_trumpet', light: ['.', '.', '.', 'x . . .', '.', '.', '.', 'x . . .'] },
  ),
  struck(
    'volcano',
    'Volcano Cymbal',
    'cymbal_swell',
    0,
    0.45,
    ['.', '.', '.', '.', '.', '.', 'x . . . . . . .', '.'],
    { icon: 'cymbal', light: ['.', '.', '.', '.', '.', '.', 'x . . .', '.'] },
  ),
  struck(
    'stonebell',
    'Stone Bell',
    'cowbell',
    0,
    0.4,
    ['x . . . . . . .', '.', '.', '.', 'x . . . . . . .', '.', '.', '.'],
    {
      light: ['x . . .', '.', '.', '.'],
    },
  ),
  struck(
    'tail',
    'Tail Whip',
    'snare',
    0,
    0.4,
    ['.', '.', '.', 'x . . .', '.', '.', '.', '. . . . . . . . . . . . x . x! x!'],
    { icon: 'snare_drum', light: ['.', '.', '.', 'x . . .', '.', '.', '.', 'x . . .'] },
  ),
];
