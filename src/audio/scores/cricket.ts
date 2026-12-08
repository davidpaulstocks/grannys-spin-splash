/**
 * Cricket Pitch: a calypso steel band in G major at 112 BPM, played at the
 * village green on a sunny afternoon.
 *
 * Rewritten 2026-12-08. The sound of calypso is the pans: two steel drums
 * playing the tune in a bright, rolling, slightly lazy ring, and a rhythm
 * section that is all syncopation and no hurry.
 *
 *  - ONE tune, eight bars, played right through by the lead steel pan with no
 *    bar of rest. It opens with the first bar of Granny's theme (fifth, third,
 *    fifth, octave), answers it falling, comes back a step lower, climbs, and
 *    ends on the home note. Its notes are placed the calypso way, anticipating
 *    the beat (a note on the "and of two", another on the "and of four").
 *  - The second pan doubles it an octave under for the first half and a third
 *    under it for the second, the way pan sections play in thirds. A trumpet
 *    and the vibraphone double it in the second half; nobody else has a tune.
 *  - Everything else keeps out of the way: the bass on 1, the and-of-2 and 4 (the
 *    calypso bass), the congas as the one busy part with the 3-3-2 accents, a
 *    guitar strumming the off-beats, an organ holding the chord, a cowbell and
 *    a rimshot marking beats. A bat on ball (claves) knocks twice before the
 *    cadences, and a polite crowd claps at the very end of the form.
 *
 * The harmony is the old calypso round: G, E minor, C, D seventh and back,
 * ending Am7 D7 G. Plain chords from the first note.
 *
 * Line-up: bass, congas, the steel pan and the shaker first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { PAVILION_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The lead pan's tune, right through, anticipating the beat. */
const PAN_TUNE: Bars = [
  "5 . 5 . 3 . 5 5 1' . 1' . 5 . . .",
  "1' . 1' 7 6 . 6 5 3 . 3 . 5 . . .",
  '4 . 4 . 2 . 4 4 6 . 6 . 4 . . .',
  '6 . 5 . 4 . 3 . 2 . 2 . . . . .',
  "5 . 5 . 3 . 5 5 1' . 1' . 3' . . .",
  "3' . 2' . 1' . 2' 3' 2' . 1' . 7 . . .",
  "6 . 6 . 7 . 1' 1' 2' . 2' . 7 . . .",
  "1' . 1' . . . 5 . 1' . . . . . . .",
];
/** What a barely-spinning pan plays of it. */
const PAN_LIGHT: Bars = [
  "5 . . . 1' . . .",
  "1' . . . 3 . . .",
  '4 . . . 6 . . .',
  '6 . . . 2 . . .',
  "5 . . . 3' . . .",
  "3' . . . 7 . . .",
  "6 . . . 2' . . .",
  "1' . . . 1' . . .",
];
/** The second pan: the tune an octave under, then a third under it. */
const PAN_SECOND: Bars = [
  "5, . 5, . 3, . 5, 5, 1', . 1', . 5, . . .",
  "1', . 1', 7, 6, . 6, 5, 3, . 3, . 5, . . .",
  '4, . 4, . 2, . 4, 4, 6, . 6, . 4, . . .',
  '6, . 5, . 4, . 3, . 2, . 2, . . . . .',
  "3 . 3 . 1 . 3 3 6 . 6 . 1' . . .",
  "1' . 7 . 6 . 7 1' 7 . 6 . 5 . . .",
  '4 . 4 . 5 . 6 6 7 . 7 . 5 . . .',
  '6 . 6 . . . 3 . 6 . . . . . . .',
];
/** The trumpet and the vibraphone join the tune for the second half. */
const SECOND_HALF_ONLY: Bars = ['.', '.', '.', '.', ...PAN_TUNE.slice(4)];
/** The flute fills only where the tune rests: the ends of bars four and eight. */
const FLUTE_FILL: Bars = [
  '.',
  '.',
  '.',
  '. . . . . . . . . . . . . 4 5 6',
  '.',
  '.',
  '.',
  ". . . . . . . . . . . . 3' 2' 1' .",
];

/** The congas, the one busy part: the 3-3-2 with its accents. */
const CONGAS = 'x! . x? x . x? x! . x! . x? x . x? x! .';
const BASS = ['z . . . . . z . . . . . z . . .', 'z . . . . . f . . . . . z . . .'];
const STRUM = '. . a+b+c . . . a+b+c . . . a+b+c . . . a+b+c .';

const SUNNY_FILTER = { closedHz: 1100, openHz: 17000 } as const;

export const CRICKET_SCORE: Score = {
  id: 'cricket',
  bpm: 112,
  tonic: 'Ab',
  mode: 'major',
  chords: ['Ab', 'Fm7', 'Db', 'Eb7', 'Ab', 'Fm7', 'Bbm7 Eb7', 'Ab'],
  swing: 0,
  trim: 1.4,
  fx: { fullness: SUNNY_FILTER },

  bed: [
    line('syn_organ', 44, 0.1, ['a+c - - - - - - -'], true),
    line('shaker', 0, 0.08, ['x? . x? . x? . x? .']),
  ],

  seats: [
    struck('bass', 'Steel Bass', 'ebass_stac', 32, 0.98, BASS, {
      icon: 'bass_guitar',
      light: ['z . . . . . . .'],
      sprayFloor: 44,
    }),
    struck('congas', 'Congas', 'conga', 0, 0.96, [CONGAS], {
      icon: 'congas',
      light: ['x . . . x . . .'],
    }),
    struck('pan', 'Lead Steel Pan', 'syn_steelpan', 68, 1.0, PAN_TUNE, {
      icon: 'vibraphone',
      light: PAN_LIGHT,
      ornament: line('syn_steelpan', 80, 0.3, PAN_TUNE),
      tremolo: { rateHz: 9, depth: 0.25 },
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.68, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('guitar', 'Strummed Guitar', 'jazz_guitar', 53, 0.52, [STRUM], {
      icon: 'acoustic_guitar',
      light: ['. . a+b+c . . . . .'],
    }),
    struck('pan2', 'Second Steel Pan', 'syn_steelpan', 68, 0.77, PAN_SECOND, {
      icon: 'vibraphone',
      light: ['.'],
      tremolo: { rateHz: 8, depth: 0.25 },
    }),
    held('organ', 'Island Organ', 'syn_organ', 49, 0.4, ['a+b+c - - - - - - -'], {
      light: ['a+c - - -'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.4, ['x . . . x . . . x . . . x . . .'], {
      light: ['x . . . . . . .'],
    }),
    struck('rim', 'Rim Click', 'rimshot', 0, 0.4, ['. . . . x . . . . . . . x . . .'], {
      icon: 'snare_drum',
      light: ['. . . . x . . .'],
    }),
    struck('kick', 'Bass Drum', 'kick', 0, 0.57, ['x . . . . . x . . . . . . . . .'], {
      icon: 'bass_drum',
      light: ['x . . .'],
    }),
    struck('marimba', 'Marimba', 'marimba', 56, 0.4, ['a . . . c . . .'], {
      light: ['a . . .'],
    }),
    struck(
      'bat',
      'Bat on Ball',
      'claves',
      0,
      0.57,
      [
        '.',
        '.',
        '.',
        '. . . . . . . . . . . . x . . .',
        '.',
        '.',
        '.',
        '. . . . . . . . . . . . x . x .',
      ],
      {
        icon: 'anvil',
        light: ['.'],
        with: [line('syn_crowd', 0, 0.12, ['.', '.', '.', '.', '.', '.', '.', 'x - - - - - - -'])],
      },
    ),
    struck('trumpet', 'Trumpet', 'trumpet_stac', 63, 0.57, SECOND_HALF_ONLY, {
      light: ['.'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 68, 0.46, SECOND_HALF_ONLY, {
      light: ['.'],
    }),
    held('flute', 'Flute', 'flute_sus', 68, 0.46, FLUTE_FILL, {
      light: ['.'],
    }),
    struck('bpan', 'Bass Pan', 'syn_steelpan', 44, 0.46, ['z . . . . . . . z . . . . . . .'], {
      icon: 'vibraphone',
      light: ['z . . .'],
      tremolo: { rateHz: 7, depth: 0.2 },
    }),
    struck('glock', 'Glockenspiel', 'glock', 80, 0.34, ['c . . . . . . .', '.'], {
      light: ['.'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.34, ['. . x . . . x . . . x . . . x .'], {
      light: ['. . x .'],
    }),
  ],

  lineup: [
    'bass',
    'congas',
    'pan',
    'shaker',
    'guitar',
    'pan2',
    'organ',
    'cowbell',
    'rim',
    'kick',
    'marimba',
    'bat',
    'trumpet',
    'vibes',
    'flute',
    'bpan',
    'glock',
    'tambourine',
  ],

  // The last third: the second pan rolls on a repeated note and the tom sings along.
  finale: [
    line('syn_steelpan', 80, 0.3, ['c c c c c c c c b b b b b b b b']),
    line('tom_lo', 0, 0.3, ['.', '. . . . . . . . . . . . x . x x']),
  ],
  // Jump-up: the pans roll the chord high over the congas and the whole crowd.
  frenzy: [
    line('syn_steelpan', 80, 0.5, ['c c c c d d d d c c c c b b b b']),
    line('syn_steelpan', 68, 0.4, ['a . c . a . c . b . d . b . d .']),
    line('conga', 0, 0.45, [CONGAS]),
    line('trumpet_stac', 63, 0.35, ['r . . r . . r . f . . f . . f .']),
    line('syn_crowd', 0, 0.2, ['x - - - - - - -']),
    line('tambourine', 0, 0.3, ['x . x . x . x . x . x . x . x .']),
  ],

  // A village pavilion on the green: a little wooden echo, bright from the start.
  room: PAVILION_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'sleighbells',
      ting: 'cowbell',
      boom: 'timpani',
      thump: 'kick',
      bass: 'ebass_stac',
      sustain: 'syn_organ',
      pad: 'syn_organ',
      lead: 'syn_steelpan',
      pluck: 'harp',
      chime: 'syn_steelpan',
      tap: 'syn_steelpan',
      knock: 'marimba',
    },
  },
};
