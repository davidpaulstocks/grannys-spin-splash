/**
 * Haunted House: a tiptoe in C harmonic minor at 92 BPM. Harmonic minor is
 * the stage-spooky scale: its raised seventh (B natural) pulls up to the home
 * note like a creaking door, and gives the band a proper G7 to resolve from.
 * The tune is a skeleton's dance on the xylophone: five quick bones, then a
 * gap, and in the gap two finger snaps. The bass tiptoes, the bassoon creeps
 * up the scale's crooked step, pizzicato strings patter on the off-beats and
 * a flute glides over the top like something behind the curtains. Friendly
 * spooky: every phrase resolves.
 *
 * Written only for instruments already recorded, so the band costs no download.
 * Line-up: bass, organ and the xylophone "bones" first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MANSION_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The skeleton dance, in scale degrees of C harmonic minor (C D Eb F G Ab B). */
const BONES: Bars = [
  "1 3 5 1' 7 . . .",
  "7 2' 4' 2' 7 . . .",
  "1' 5 3 5 6 . 5 .",
  "4 . 6 . 1' . . .",
  "3' . 1' 6 . 1' 3' .",
  "4' 3' 2' 1' 6 . 4 .",
  "5 . 7 . 2' . 4' .",
  "3' . 2' 7 1' . . .",
];

/** The ghost: a flute line that slides over the top, landing on each chord's own note. */
const GHOST: Bars = [
  '5 - - - 6 - 5 -',
  '7 - - - - - . .',
  "3' - - - 2' - 1' -",
  '6 - - - - - . .',
  "3' - - - 1' - 3' -",
  "4' - - - - - . .",
  "2' - - - 4' - 2' -",
  "1' - - - - - . .",
];

export const HAUNTED_SCORE: Score = {
  id: 'haunted',
  bpm: 92,
  tonic: 'C',
  mode: 'harmonic',
  chords: ['Cm', 'G7', 'Cm', 'Fm', 'Ab', 'Fm', 'G7', 'Cm'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.15,

  bed: [
    line('organ', 48, 0.1, ['a+c - - -'], true),
    line('bass_pizz', 36, 0.28, ['z . . .']),
    line('claves', 0, 0.1, ['x . x? .']),
  ],

  seats: [
    struck('bass', 'Tiptoe Bass', 'bass_pizz', 36, 0.9, ['z . . . . . f .', 'z . . . . z . .'], {
      light: ['z . . .'],
      sprayFloor: 48,
    }),
    held('organ', 'Creaky Organ', 'organ', 48, 0.6, ['a+c - - - - - - -', 'a+b+c - - - . . . .'], {
      light: ['a+c -'],
    }),
    struck('bones', 'Xylophone Bones', 'xylo', 72, 0.8, BONES, {
      icon: 'marimba',
      light: [
        '1 5 7 .',
        "7 4' 7 .",
        "1' 3 6 .",
        "4 6 1' .",
        "3' 6 3' .",
        "4' 2' 6 .",
        "5 7 2' .",
        "3' 2' 1' .",
      ],
      ornament: line('glock', 84, 0.3, ['. . . . . . c .']),
    }),
    struck(
      'snaps',
      'Finger Snaps',
      'clap',
      0,
      0.7,
      ['. . . . . x x .', '. . . . . x x .', '.', '. . . . . x x .'],
      {
        light: ['. . . x', '. . . x', '.', '. . . x'],
      },
    ),
    struck('bassoon', 'Creeping Bassoon', 'bassoon_stac', 48, 0.7, ['5, . 6, . 7, . 1 .', '.'], {
      light: ['5, . 7, .', '.'],
    }),
    struck(
      'pizz',
      'Tiptoe Strings',
      'violin_pizz',
      60,
      0.6,
      ['. a . c . b . .', '. c . a . . . .'],
      {
        icon: 'violin',
        light: ['. a . b', '. c . .'],
      },
    ),
    held('ghost', 'Ghostly Flute', 'flute_sus', 72, 0.5, GHOST, {
      light: ['5 -', '7 -', "3' -", '6 -', "3' -", "4' -", "2' -", "1' -"],
    }),
    struck('clock', 'Grandfather Clock', 'claves', 0, 0.5, ['x . . . x? . . .'], {
      icon: 'clappers',
      light: ['x . x? .'],
    }),
    struck('celesta', 'Music Box', 'glock', 84, 0.45, ['.', '. . . . . . . . a c b c a . . .'], {
      light: ['.', '. . a c'],
    }),
    struck('heartbeat', 'Heartbeat Drum', 'timpani', 36, 0.8, ['r . . r? . . . .'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    held('cello', 'Cello', 'cello_sus', 36, 0.55, ['r - - - - - f -'], {
      light: ['r -'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 48, 0.5, ['. . . . c - b -', 'a - - - . . . .'], {
      light: ['. . c -', 'a - . .'],
    }),
    held('door', 'Creaking Door', 'viola_sus', 48, 0.4, ['z - - - - - - -', '.', '.', '.'], {
      icon: 'cello',
      light: ['z - - -', '.', '.', '.'],
    }),
    struck(
      'harp',
      'Harp',
      'harp',
      48,
      0.45,
      ['.', '.', '.', "1 2 3 4 5 6 7 1' 2' 3' 4' 5' 6' 7' . ."],
      {
        light: ['.', '.', '.', "1 3 5 1'"],
      },
    ),
    held('horn', 'French Horn', 'horn_sus', 48, 0.45, ['.', 'b - - - - - - -'], {
      light: ['.', 'b -'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      48,
      0.5,
      ['. . . . . . r .', '. . . . r . . .'],
      {
        light: ['. . . r', '. . r .'],
      },
    ),
    struck('bell', 'Midnight Bell', 'triangle', 0, 0.45, ['x . . . . . . .', '.', '.', '.'], {
      icon: 'glockenspiel',
      light: ['x . . .', '.', '.', '.'],
    }),
    struck('rattle', 'Rattling Chains', 'tambourine', 0, 0.4, ['. . . . . . x? x?'], {
      light: ['. . . x?'],
    }),
  ],

  lineup: [
    'bass',
    'organ',
    'bones',
    'snaps',
    'bassoon',
    'pizz',
    'ghost',
    'clock',
    'celesta',
    'heartbeat',
    'cello',
    'clarinet',
    'door',
    'harp',
    'horn',
    'trombone',
    'bell',
    'rattle',
  ],

  // The last third: the strings scurry and the clock ticks twice as fast.
  finale: [
    line('violin_pizz', 60, 0.4, ['a c d c b c d c a c d c b d c a']),
    line('timpani', 36, 0.5, ['r . r . r . r r']),
    line('claves', 0, 0.3, ['x x x x x x x x']),
  ],
  // The monster mash: the organ stabs, the bones run and the whole house jumps.
  frenzy: [
    line('organ', 48, 0.4, ['a+b+c . a+b+c . a+b+c a+b+c . a+b+c']),
    line('xylo', 72, 0.4, ["1' 7 1' 2' 3' 2' 1' 7 6 5 6 7 1' 2' 3' 5'"]),
    line('trumpet_stac', 60, 0.5, ['r . . r . . r t']),
    line('snare', 0, 0.4, ['x . x x x . x x']),
    line('bass_drum', 0, 0.8, ['x . . x . . x .']),
    line('timpani', 36, 0.55, ['r . f, . r . f, r']),
  ],

  // A big empty mansion, which echoes a long way; the house's own thunder, bells and organ play the set pieces.
  room: MANSION_ROOM,
  palette: {
    instruments: {
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'organ',
      pad: 'violin_sus',
      lead: 'oboe_sus',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
