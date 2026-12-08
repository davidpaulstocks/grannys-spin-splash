/**
 * On the Train: train-beat bluegrass in G major at 126 BPM, in two, on the
 * rails through the hills.
 *
 * Rewritten 2026-12-08. Bluegrass has a handful of sounds and each of them
 * is doing one job:
 *
 *  - The brush snare plays the TRAIN BEAT: sixteenths all bar long, ghosted,
 *    with the accent on the "and" of each beat, so the band rocks like a
 *    carriage on the rails. It is the one busy rhythm part.
 *  - The bass walks root and fifth on the beats, the guitar chops the chord
 *    on two and four (the boom-chick), the banjo rolls the chord forward in
 *    eighths, the cello holds the harmony, and the claves click on the beats
 *    like wheels on the joins.
 *  - ONE tune, eight bars, fiddled right through with no bar of rest by the
 *    fiddle. It opens with the first bar of Granny's theme, rises, comes back
 *    a third lower over C, climbs on the E minor and C, and ends on the home
 *    note. The second fiddle plays the double-stop under it (an octave under
 *    for the first half, a third under for the second), the harmonica and the
 *    mandolin double it, and nobody plays a tune of their own.
 *  - At the end of the form, in the last bar, a three-note calliope whistle
 *    chord blows as the train pulls in.
 *
 * Harmony: G, C, G, E minor; G, C, D seventh, G. Plain chords.
 * Line-up: the brush snare, bass, banjo and fiddle first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CARRIAGE_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The fiddle's tune, right through, bowed. */
const FIDDLE_TUNE: Bars = [
  "5 - 3 5 1' - 5 -",
  "1' - 7 6 5 - 3 5",
  '3 - 1 3 6 - 3 -',
  '2 - 3 2 1 - - -',
  "5 - 3 5 1' - 3' -",
  "3' - 2' 1' 7 - 5 -",
  "6 - 7 1' 2' - 7 -",
  "1' - - - - - - -",
];
/** What a barely-spinning fiddle plays of it. */
const FIDDLE_LIGHT: Bars = [
  "5 - - 1'",
  "1' - - 5",
  '3 - - 6',
  '2 - - 1',
  "5 - - 3'",
  "3' - - 5",
  "6 - - 2'",
  "1' - - -",
];
/** The second fiddle: an octave under, then a third under for the double-stops. */
const FIDDLE_STOP: Bars = [
  "5, - 3, 5, 1', - 5, -",
  "1', - 7, 6, 5, - 3, 5,",
  '3, - 1, 3, 6, - 3, -',
  '2, - 3, 2, 1, - - -',
  "3 - 1 3 6 - 1' -",
  "1' - 7 6 5 - 3 -",
  '4 - 5 6 7 - 5 -',
  '6 - - - - - - -',
];
/** The harmonica and the mandolin join the tune in the second half. */
const SECOND_HALF_ONLY: Bars = ['.', '.', '.', '.', ...FIDDLE_TUNE.slice(4)];
/** The three-note calliope whistle, once, at the end of the form. */
const WHISTLE: Bars = ['.', '.', '.', '.', '.', '.', '.', 'a+b+c - - - - - - -'];
/** The train beat on the brush: ghosted sixteenths, accented on the "and" of each beat. */
const TRAIN_BEAT = 'x? x? x! x? x? x? x! x? x? x? x! x? x? x? x! x?';
/** The banjo's forward roll in eighths. */
const ROLL = 'a b c a b c a b';
/** The boom of the bass: root and fifth on the beats. */
const BOOM = 'z . . . f . . . z . . . f . . .';
/** The chick of the guitar: the chord on two and four. */
const CHICK = '. . . . a+b+c . . . . . . . a+b+c . . .';

const HILLSIDE = { closedHz: 1000, openHz: 17000 } as const;

export const TRAIN_SCORE: Score = {
  id: 'train',
  bpm: 126,
  tonic: 'G',
  mode: 'major',
  chords: ['G', 'C', 'G', 'Em', 'G', 'C', 'D7', 'G'],
  swing: 0,
  trim: 1.25,
  fx: { fullness: HILLSIDE },

  bed: [
    line('cello_sus', 43, 0.1, ['a+c - - - - - - -'], true),
    line('claves', 0, 0.06, ['x? . . . x? . . .']),
  ],

  seats: [
    struck('brush', 'Brush Snare', 'brush_snare', 0, 0.5, [TRAIN_BEAT], {
      icon: 'snare_drum',
      light: ['x . . . x . . .'],
    }),
    struck('bass', 'Upright Bass', 'bass_pizz', 31, 0.8, [BOOM], {
      light: ['z . . . . . . .'],
      sprayFloor: 43,
    }),
    struck('banjo', 'Banjo', 'syn_banjo', 55, 0.5, [ROLL], {
      icon: 'banjo',
      light: ['a . . . b . . .'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 55, 1.0, FIDDLE_TUNE, {
      light: FIDDLE_LIGHT,
      ornament: line('violin_sus', 67, 0.25, FIDDLE_TUNE, true),
    }),
    struck('guitar', 'Rhythm Guitar', 'jazz_guitar', 50, 0.45, [CHICK], {
      icon: 'acoustic_guitar',
      light: ['. . . . a+b+c . . .'],
    }),
    held('cello', 'Cello', 'cello_sus', 43, 0.35, ['a+c - - - - - - -'], {
      light: ['a - - -'],
    }),
    held('fiddle2', 'Second Fiddle', 'violin_sus', 55, 0.6, FIDDLE_STOP, {
      icon: 'violin',
      light: ['.'],
    }),
    held('harmonica', 'Harmonica', 'syn_harmonica', 67, 0.5, SECOND_HALF_ONLY, {
      icon: 'tin_whistle',
      light: ['.'],
    }),
    struck('mandolin', 'Mandolin', 'syn_pluck', 67, 0.35, FIDDLE_TUNE, {
      icon: 'banjo',
      light: ['.'],
      tremolo: { rateHz: 10, depth: 0.3 },
    }),
    struck('wheels', 'Wheel Clicks', 'claves', 0, 0.3, ['x . . . x . . . x . . . x . . .'], {
      icon: 'anvil',
      light: ['x . . .'],
    }),
    struck('kick', 'Kick', 'kick_soft', 0, 0.4, ['x . . . . . . . x . . . . . . .'], {
      icon: 'bass_drum',
      light: ['x . . .'],
    }),
    struck('stick', 'Sidestick', 'sidestick', 0, 0.3, ['. . . . x . . . . . . . x . . .'], {
      icon: 'snare_drum',
      light: ['. . . . x . . .'],
    }),
    held('whistle', 'Train Whistle', 'syn_calliope', 55, 0.6, WHISTLE, {
      icon: 'organ',
      light: ['.'],
    }),
    struck(
      'bell',
      'Engine Bell',
      'triangle',
      0,
      0.3,
      ['.', '.', '.', 'x . . . . . . .', '.', '.', '.', 'x . . .'],
      {
        icon: 'cowbell',
        light: ['.'],
      },
    ),
    struck(
      'rattle',
      'Rails',
      'syn_rattle',
      0,
      0.2,
      ['.', '.', '.', '.', '.', '.', 'x - - -', 'x - - -'],
      {
        icon: 'clappers',
        light: ['.'],
      },
    ),
    struck(
      'steam',
      'Steam',
      'syn_wind',
      0,
      0.2,
      ['x - - - - - - -', '.', '.', '.', 'x - - - - - - -', '.', '.', '.'],
      {
        icon: 'speaking_trumpet',
        light: ['.'],
      },
    ),
    struck('glock', 'Glockenspiel', 'glock', 79, 0.3, ['c . . . . . . .', '.'], {
      light: ['.'],
    }),
    struck('harp', 'Harp', 'harp', 43, 0.3, ['a . . . . . . .'], {
      light: ['.'],
    }),
  ],

  lineup: [
    'brush',
    'bass',
    'banjo',
    'fiddle',
    'guitar',
    'cello',
    'fiddle2',
    'harmonica',
    'mandolin',
    'wheels',
    'kick',
    'stick',
    'whistle',
    'bell',
    'rattle',
    'steam',
    'glock',
    'harp',
  ],

  // The last third: the mandolin tremolos on the beat and the fiddle saws an open fifth under the tune.
  finale: [
    line('syn_pluck', 67, 0.25, ['a c a c a c a c']),
    line('violin_sus', 43, 0.25, ['r - - - - - - -'], true),
  ],
  // The breakdown: banjo and fiddle at full tilt, the train beat dug in with a kick on every beat.
  frenzy: [
    line('syn_banjo', 55, 0.5, ['a b c a b c a b a b c a b c a c']),
    line('violin_sus', 55, 0.45, FIDDLE_TUNE, true),
    line('kick_soft', 0, 0.45, ['x . . . x . . . x . . . x . . .']),
    line('brush_snare', 0, 0.4, [TRAIN_BEAT]),
    line('syn_calliope', 55, 0.3, ['a+b+c - - - - - - -'], true),
  ],

  // A narrow wooden carriage: a little reverb, a touch dark until the round opens it up.
  room: CARRIAGE_ROOM,
  palette: {
    instruments: {
      roll: 'brush_swirl',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      bass: 'bass_pizz',
      sustain: 'cello_sus',
      pad: 'violin_sus',
      lead: 'violin_sus',
      pluck: 'syn_banjo',
      chime: 'glock',
      tap: 'syn_harmonica',
      knock: 'syn_pluck',
    },
  },
};
