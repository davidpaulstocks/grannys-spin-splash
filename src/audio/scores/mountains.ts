/**
 * Mountains: an alpine dance in B flat major at 108 BPM with a triplet
 * lilt, so every beat goes long-short and the whole band rocks from foot to
 * foot. The tuba goes oom and the accordion goes pah-pah after it. The tune
 * is a yodel: it works by flipping between a low note and a high one a
 * sixth or an octave away, over and over, which is what a yodel is. An
 * alphorn holds the home note and its fifth under the first bar of each
 * half and plays the open-air call (one, three, five, eight) to finish, an
 * echo answers from across the valley, and cowbells clonk whenever they
 * feel like it.
 *
 * Written only for instruments already recorded, so the band costs no download.
 * Line-up: tuba, accordion and the yodelling clarinet first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MEADOW_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The lilt: off-beat eighths land two-thirds of the way through the beat. */
const LILT = 1 / 6;

/** The yodel, in scale degrees of B flat major: low note, high note, low note, high note. */
const YODEL: Bars = [
  "1 5 3' 5 1' . 5 .",
  "7, 5 2' 5 7 . 5 .",
  "1 5 3' 5 5' . 3' .",
  "4' . 1' . 6 . . .",
  "3' 1' 5 1' 3' . 1' .",
  "2' 7 5 7 2' . 4' .",
  "4' 1' 6 1' 2' 7 5 7",
  "1' . 5 . 1 . . .",
];

/** The alphorn: long home notes, then the call up the open notes of the horn. */
const ALPHORN: Bars = [
  '1 - - - 5 - - -',
  '.',
  '.',
  '.',
  '1 - - - 5 - - -',
  '.',
  '.',
  "1 - 3 5 1' - - -",
];

export const MOUNTAINS_SCORE: Score = {
  id: 'mountains',
  bpm: 108,
  tonic: 'Bb',
  mode: 'major',
  chords: ['Bb', 'F7', 'Bb', 'Eb', 'Bb', 'F7', 'Eb F7', 'Bb'],
  swing: LILT,

  bed: [
    line('organ', 58, 0.1, ['. a+c . a+c']),
    line('tuba_stac', 34, 0.28, ['z . . .']),
    line('cowbell', 0, 0.08, ['. . . x?']),
  ],

  seats: [
    struck('tuba', 'Tuba', 'tuba_stac', 34, 1.1, ['z . . . f . . .', 'z . . . f . z t'], {
      light: ['z . f .'],
      sprayFloor: 46,
    }),
    struck('accordion', 'Accordion', 'organ', 58, 0.65, ['. a+b+c a+b+c . . a+b+c a+b+c .'], {
      icon: 'organ',
      light: ['. a+c . a+c'],
    }),
    struck('yodel', 'Yodelling Clarinet', 'clarinet_stac', 58, 0.85, YODEL, {
      icon: 'clarinet',
      light: [
        "1 3' 1' 5",
        "7, 2' 7 5",
        "1 3' 5' 3'",
        "4' 1' 6 .",
        "3' 5 3' 1'",
        "2' 5 2' 4'",
        "4' 6 2' 5",
        "1' 5 1 .",
      ],
      ornament: line('clarinet_stac', 70, 0.3, ['. . . . . . . c']),
    }),
    struck('cowbells', 'Cowbells', 'cowbell', 0, 0.5, ['x . . . . x . .', '. . x . . . . x'], {
      light: ['x . . .', '. x . .'],
    }),
    held('alphorn', 'Alphorn', 'horn_sus', 46, 0.65, ALPHORN, {
      icon: 'french_horn',
      light: ['1 - 5 -', '.', '.', '.', '1 - 5 -', '.', '.', "1 3 1' -"],
    }),
    struck('zither', 'Zither', 'harp', 58, 0.5, ['a+c a+c a+c a+c b+c b+c b+c b+c'], {
      icon: 'harp',
      light: ['a+c . b+c .'],
    }),
    struck(
      'trumpet',
      'Flugelhorn',
      'trumpet_stac',
      58,
      0.6,
      ['.', '.', '.', ". . . . 6 . 1' .", '.', '.', '.', '. . . . 5 3 1 .'],
      {
        icon: 'trumpet',
        light: ['.', '.', '.', '. . 6 .', '.', '.', '.', '. . 5 1'],
      },
    ),
    held('clarinet2', 'Second Clarinet', 'clarinet_sus', 58, 0.45, ['b - - - c - b -'], {
      icon: 'clarinet',
      light: ['b - c -'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.65, ['x . . x x . . x'], {
      light: ['x . x .'],
    }),
    struck('clogs', 'Dancing Clogs', 'claves', 0, 0.5, ['. . x . x . . .', '. x . . x . x .'], {
      icon: 'clappers',
      light: ['. x . .', '. . x .'],
    }),
    struck('echo', 'Valley Echo', 'flute_stac', 70, 0.4, ['.', '. . c . a . . .', '.', '.'], {
      icon: 'flute',
      light: ['.', '. c . .', '.', '.'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 46, 0.55, ['. . z . . . f .'], {
      light: ['. z . f'],
    }),
    struck('glock', 'Edelweiss Bells', 'glock', 70, 0.45, ['.', '. . . . c . d .'], {
      light: ['.', '. . c .'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 58, 0.45, ['c - b - c - - -'], {
      icon: 'violin',
      light: ['c - - -'],
    }),
    struck('triangle', 'Triangle', 'triangle', 0, 0.4, ['. x . . . x . .'], {
      light: ['. x . .'],
    }),
    struck('goatbells', 'Goat Bells', 'sleighbells', 0, 0.35, ['. x? . . . x? . .'], {
      icon: 'tambourine',
      light: ['. x? . .'],
    }),
    struck('cablecar', 'Cable-Car Marimba', 'marimba', 58, 0.45, ['a . . c . . a .'], {
      icon: 'marimba',
      light: ['a . . c'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 0.95, ['x . . . . . . x?'], {
      light: ['x . . .'],
    }),
  ],

  lineup: [
    'tuba',
    'accordion',
    'yodel',
    'cowbells',
    'alphorn',
    'zither',
    'trumpet',
    'clarinet2',
    'snare',
    'clogs',
    'echo',
    'bassoon',
    'glock',
    'fiddle',
    'triangle',
    'goatbells',
    'cablecar',
    'bassdrum',
  ],

  // The last third: the dance speeds up, the accordion shaking its bellows.
  finale: [
    line('organ', 58, 0.35, ['a+c a+c . a+c a+c . a+c .']),
    line('tuba_stac', 34, 0.5, ['z . f . z f . f']),
    line('cowbell', 0, 0.3, ['x . x x . x . x']),
  ],
  // The summit: everyone yodels at once and the alphorn holds the whole valley.
  frenzy: [
    line('clarinet_stac', 58, 0.45, ["r f t' f o f t' f"]),
    line('horn_sus', 46, 0.45, ['r+f - - - o - - -'], true),
    line('trumpet_stac', 58, 0.55, ['o . f . o . . .', "o . f . t' . . ."]),
    line('snare', 0, 0.4, ['x x . x x . x x']),
    line('bass_drum', 0, 0.8, ['x . . x? x . . x?']),
    line('cowbell', 0, 0.35, ['x x . x . x x .']),
  ],

  // A mountain meadow, wide open, with a clean echo off the peaks; the band's own bells, snare and horns play the set pieces.
  room: MEADOW_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'cowbell',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'tuba_stac',
      sustain: 'horn_sus',
      lead: 'trumpet_stac',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
