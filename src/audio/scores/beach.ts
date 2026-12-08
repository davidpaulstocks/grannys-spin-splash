/**
 * Beach: one-drop reggae in C major at 78 BPM.
 *
 * Reggae is a music of space. The one-drop gives its name to the groove: the
 * kick and the rim shot land together on beat THREE, and beat one, where almost
 * every other music puts its weight, is left empty. A guitar chops on the
 * off-beats (the skank) while an organ bubbles in pairs on the other off-beats,
 * and a melodic bass walks around the chord, always a little behind, never on
 * the one. Long gaps are the point; the tune has to breathe in them. A spring
 * reverb splashes the rim, and a dub delay throws the skank and the siren back
 * into the lagoon.
 *
 * ONE tune, eight bars, played right through on the steel pan. Its first bar
 * is the first bar of Granny's theme (fifth, third, fifth, octave); a falling
 * answer follows, the opening comes back on bar three, the second half climbs
 * to the high E and then comes down by steps to the home note. The melodica
 * (the little blown keyboard every reggae record has) and the flute sing it with
 * the pan in the second half, a third under and an octave over; the horns play
 * it an octave below. Everyone else keeps to the beat or the gaps.
 *
 * Line-up: bass, the one-drop, the skank and the steel pan first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { shiftDegrees } from './degreeShift';
import { LAGOON_ROOM } from './rooms';
import { held, line, struck } from './shared';

const TUNE: Bars = [
  "5 - 3 5 1' - 5 -",
  '6 - 5 3 2 - - -',
  "5 - 3 5 1' - 5 -",
  '6 - 5 4 3 - 2 -',
  "3 - 5 1' 3' - 2' -",
  "1' - 6 5 6 - 1' -",
  "2' - 1' 7 6 - 5 -",
  '1 - - - - - - -',
];
const OUTLINE: Bars = ["5 1'", '6 2', "5 1'", '6 3', "3 3'", "1' 6", "2' 6", '1 -'];
/** The second half only, for a voice that joins the pan late. */
function secondHalf(bars: Bars): Bars {
  return ['.', '.', '.', '.', ...bars.slice(4)];
}
const SECOND_OUTLINE: Bars = ['.', '.', '.', '.', ...OUTLINE.slice(4)];

/** The bass never plays the one: it comes in behind the beat and walks round the chord. */
const BASS: Bars = [
  '. . . . . . z . . . f . . . z .',
  '. . . . . . z . . . o . . . f .',
  '. . . . . . z . . . f . . . z .',
  '. . . . . . z . . . f . . . o .',
];

const DUB = { steps: 3, feedback: 0.45, mix: 0.3, seats: ['skank', 'drums', 'siren'] } as const;
const WARM = { closedHz: 1000, openHz: 15000 } as const;

export const BEACH_SCORE: Score = {
  id: 'beach',
  bpm: 78,
  tonic: 'Bb',
  mode: 'major',
  chords: ['Bb', 'Eb', 'Bb', 'F', 'Gm', 'Eb', 'F', 'Bb'],
  swing: 0,
  trim: 1.15,
  fx: { delay: DUB, fullness: WARM },

  bed: [
    line('syn_pad', 46, 0.12, ['a+c - - - - - - -'], true),
    line('kick', 0, 0.2, ['. . . . . . . . x . . . . . . .']),
    line('shaker', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    struck('bass', 'Dub Bass', 'ebass', 29, 1.9, BASS, {
      light: ['. . z .'],
      sprayFloor: 41,
    }),
    struck('drums', 'One Drop', 'rimshot', 0, 1.8, ['. . . . . . . . x! . . . . . . .'], {
      light: ['. . x .'],
      with: [line('kick', 0, 1.3, ['. . . . . . . . x . . . . . . .'])],
      spray: 'tom_hi',
    }),
    struck(
      'skank',
      'Skank Guitar',
      'jazz_guitar',
      53,
      1.1,
      ['. . . . . . a+b . . . . . . . a+b .'],
      {
        icon: 'electric_guitar',
        light: ['. . a+b .'],
        with: [line('syn_organ', 53, 0.4, ['. . a+c a+c . . . . . . a+c a+c . . . .'])],
      },
    ),
    struck('pan', 'Steel Pan', 'syn_steelpan', 58, 1.9, TUNE, {
      light: OUTLINE,
      ornament: line('syn_steelpan', 70, 0.3, TUNE),
    }),
    held('melodica', 'Melodica', 'syn_accordion', 55, 0.5, secondHalf(shiftDegrees(TUNE, -2)), {
      light: shiftDegrees(SECOND_OUTLINE, -2),
    }),
    struck('hats', 'Hi-hat', 'hat_closed', 0, 0.4, ['x? x? x? x? x? x? x? x?'], {
      light: ['. . x .'],
    }),
    struck('conga', 'Congas', 'conga', 0, 0.5, ['. . . . . . . x . . x . . . . x'], {
      light: ['. . . x'],
    }),
    held('pad', 'Organ Pad', 'syn_pad', 46, 0.35, ['a+c - - - - - - -'], {
      light: ['a - - -'],
    }),
    held('horns', 'Horn Section', 'tenor_sus', 46, 0.5, secondHalf(shiftDegrees(TUNE, -7)), {
      light: shiftDegrees(SECOND_OUTLINE, -7),
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.35, ['x? x x? x x? x x? x'], {
      light: ['x . x .'],
    }),
    struck('claves', 'Woodblock', 'claves', 0, 0.35, ['. . . . . . . . . . . . x . . .'], {
      light: ['.', '. . . x'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.35, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('triangle', 'Triangle', 'triangle', 0, 0.3, ['x . . . . . . .', '.'], {
      icon: 'tambourine',
      light: ['x . . .', '.'],
    }),
    struck(
      'siren',
      'Dub Siren',
      'syn_zap',
      0,
      0.4,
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
      {
        icon: 'turntable',
        light: ['.', '.', '.', '. . . x'],
      },
    ),
    held('flute', 'Flute', 'flute_sus', 67, 0.45, secondHalf(TUNE), {
      light: SECOND_OUTLINE,
    }),
    held('cello', 'Cello', 'cello_sus', 34, 0.5, ['r - - - - - - -'], {
      light: ['r -'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 53, 0.4, ['. . . . . . . . . . . . a+c . . .'], {
      light: ['. . . a'],
    }),
    struck('glock', 'Sea Glass', 'glock', 70, 0.3, ['c . . . . . . .', '.', '.', '.'], {
      light: ['c . . .', '.', '.', '.'],
    }),
  ],

  lineup: [
    'bass',
    'drums',
    'skank',
    'pan',
    'melodica',
    'hats',
    'conga',
    'pad',
    'horns',
    'shaker',
    'claves',
    'tambourine',
    'triangle',
    'siren',
    'flute',
    'cello',
    'vibes',
    'glock',
  ],

  // The last third: a sub-bass breathes under the chord and the rim answers on the fourth beat.
  finale: [
    line('syn_bass_sub', 29, 0.5, ['z - - - - - - -'], true),
    line('tom_hi', 0, 0.35, ['. . . . . . . . . . . . x . . .']),
  ],
  // The big wave: the pan repeats the opening of the tune over the drop, the horns stab and the siren goes.
  frenzy: [
    line('syn_steelpan', 58, 0.6, ["5 . 3 5 1' . . . 5 . 3 5 1' . . ."]),
    line('rimshot', 0, 0.7, ['. . . . . . . . x! . . . . . . .']),
    line('kick', 0, 0.8, ['. . . . . . . . x . . . . . . .']),
    line('jazz_guitar', 53, 0.45, ['. . . . . . a+b . . . . . . . a+b .']),
    line('syn_zap', 0, 0.4, ['x . . . . . . . . . . . . . . .']),
    line('syn_brass', 53, 0.45, ['. . . . . . a+c . . . . . . . a+c .']),
    line('crash', 0, 0.4, ['x . . . . . . . . . . . . . . .']),
  ],

  room: LAGOON_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'crash',
      shimmer: 'shaker',
      ting: 'triangle',
      boom: 'kick',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'syn_organ',
      pad: 'syn_pad',
      lead: 'syn_steelpan',
      pluck: 'harp',
      chime: 'syn_bell_fm',
      tap: 'syn_bell_fm',
      knock: 'syn_steelpan',
    },
  },
};
