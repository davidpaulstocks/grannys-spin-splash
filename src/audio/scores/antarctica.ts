/**
 * Antarctica: glass and ice in E lydian at 80 BPM.
 *
 * The music is made to be cold and bright and very still. Lydian is the major
 * scale with its fourth raised (A sharp over an E tonic), the sound of a pane
 * of ice catching the light, and the harmony just moves from one clean chord to
 * the next (E, F sharp, E, B, C sharp minor, F sharp, B, E) without a dominant
 * seventh anywhere. A glass pad holds each chord. A bassoon waddles on the low
 * notes like a penguin, with a pizzicato bass under it.
 *
 * ONE tune, eight bars, struck on the glockenspiel at half the speed of Granny's
 * theme, so each of its four quarter-notes a bar rings out into the long reverb
 * of a glacier. The first bar is the first bar of the theme (fifth, third,
 * fifth, octave); the second falls to the long note; the opening returns on bar
 * three; the second half climbs to the high third, walks down through the raised
 * fourth (the A sharp, the one note that says "lydian") and comes to rest on E.
 * The vibraphone doubles it an octave below the whole way, the music box in unison
 * (so each note rings doubled) and the violins a third under it in the second half.
 *
 * The one thing that moves against it is the second set of chimes: a pattern
 * three steps long over a bar of sixteen, so it lands in a different place against the
 * pulse every bar (it takes sixteen bars to come back round), and the sleigh
 * bells, a pattern of five. They are quiet. They do not carry the tune; they are the
 * shimmer of ice shifting.
 *
 * Line-up: the glockenspiel, the glass pad, the waddling bassoon and the
 * drifting chimes first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { shiftDegrees } from './degreeShift';
import { GLACIER_ROOM } from './rooms';
import { held, line, struck } from './shared';

const TUNE: Bars = [
  "5 3 5 1'",
  '7 6 5 -',
  "5 3 5 1'",
  "2' 1' 7 -",
  "3' - 2' 1'",
  '7 6 5 4',
  '5 - 4 3',
  '1 - - -',
];
const OUTLINE: Bars = ["5 1'", '7 5', "5 1'", "2' 7", "3' 1'", '7 4', '5 3', '1 -'];
function secondHalf(bars: Bars): Bars {
  return ['.', '.', '.', '.', ...bars.slice(4)];
}

/** Three steps apart in a bar of sixteen: the pattern lands somewhere new every bar. */
const DRIFT = 'a . . b . . c . . d . . c . . b';
/** Five steps apart. */
const SLEIGH = 'x . . . . x? . . . . x . . . . x?';

const ICE_ECHO = { steps: 6, feedback: 0.4, mix: 0.25, seats: ['glock', 'chimes'] } as const;
const SHIMMER = { depthMs: 4, rateHz: 0.4, mix: 0.3 } as const;
const CREAK = { cents: 7, rateHz: 0.25 } as const;
const COLD = { closedHz: 1200, openHz: 18000 } as const;

export const ANTARCTICA_SCORE: Score = {
  id: 'antarctica',
  bpm: 80,
  tonic: 'B',
  mode: 'lydian',
  chords: ['B', 'C#', 'B', 'F#', 'G#m', 'C#', 'F#', 'B'],
  swing: 0,
  trim: 1.15,
  fx: { delay: ICE_ECHO, chorus: SHIMMER, wobble: CREAK, fullness: COLD },

  bed: [
    line('syn_glass', 47, 0.12, ['a+c - - - - - - -'], true),
    line('bass_drum', 0, 0.12, ['x . . . . . . .']),
    line('syn_tick', 0, 0.06, ['. x . x']),
  ],

  seats: [
    struck('glock', 'Glockenspiel', 'glock', 67, 1.3, TUNE, {
      light: OUTLINE,
      ornament: line('glock', 67, 0.25, shiftDegrees(TUNE, -2)),
    }),
    held('glass', 'Glass Pad', 'syn_glass', 47, 0.7, ['a+c - - - - - - -'], {
      icon: 'glockenspiel',
      light: ['a - - -'],
    }),
    struck(
      'bassoon',
      'Waddling Bassoon',
      'bassoon_stac',
      33,
      1.1,
      ['z . . . . . z . . . z . . . . .'],
      {
        light: ['z . . .'],
        with: [line('bass_pizz', 33, 0.5, ['z . . . . . . . z . . . . . . .'])],
        sprayFloor: 45,
      },
    ),
    struck('chimes', 'Ice Chimes', 'syn_bell_fm', 71, 0.6, [DRIFT], {
      icon: 'glockenspiel',
      light: ['a . . .'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 55, 0.5, shiftDegrees(TUNE, -7), {
      light: shiftDegrees(OUTLINE, -7),
    }),
    struck('sleigh', 'Sleigh Bells', 'sleighbells', 0, 0.3, [SLEIGH], {
      light: ['x . . .'],
    }),
    struck('harp', 'Harp', 'harp', 47, 0.35, ['a . . . . . . . c . . . . . . .'], {
      light: ['a . . .'],
    }),
    held('violins', 'Violins', 'violin_sus', 59, 0.5, secondHalf(shiftDegrees(TUNE, -2)), {
      light: ['.', '.', '.', '.', '3 1', '5 2', '3 1', '1, -'],
    }),
    struck('musicbox', 'Music Box', 'syn_musicbox', 67, 0.4, secondHalf(TUNE), {
      light: ['.', '.', '.', '.', "3' 1'", '7 4', '5 3', '1 -'],
    }),
    held('cello', 'Cello', 'cello_sus', 35, 0.5, ['r - - - - - - -'], {
      light: ['r -'],
    }),
    held('wind', 'Polar Wind', 'syn_wind', 0, 0.3, ['x - - - - - - -', '.'], {
      icon: 'speaking_trumpet',
      light: ['x -', '.'],
    }),
    struck('ticks', 'Cracking Ice', 'syn_tick', 0, 0.35, ['x . . . x . . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck('triangle', 'Triangle', 'triangle', 0, 0.3, ['x . . . . . . .', '.'], {
      icon: 'tambourine',
      light: ['x . . .', '.'],
    }),
    held('horn', 'French Horn', 'horn_sus', 35, 0.4, ['a - - - - - - -'], {
      light: ['a - - -'],
    }),
    held('choir', 'Frozen Choir', 'syn_vox_aah', 59, 0.35, ['c - - - - - - -', '.'], {
      icon: 'robot_singer',
      light: ['c - - -', '.'],
    }),
    struck('heart', 'Soft Drum', 'bass_drum', 0, 0.45, ['x . . . . . . .', '.'], {
      light: ['x . . .', '.'],
    }),
    struck(
      'swell',
      'Cymbal Swell',
      'cymbal_swell',
      0,
      0.35,
      ['.', '.', '.', 'x - - -', '.', '.', '.', 'x - - -'],
      {
        icon: 'cymbal',
        light: ['.', '.', '.', 'x -'],
      },
    ),
    held(
      'theremin',
      'Aurora',
      'syn_theremin',
      71,
      0.3,
      ['3 - - - - - - -', '.', '5 - - - - - - -', '.'],
      {
        light: ['3 -', '.', '5 -', '.'],
      },
    ),
  ],

  lineup: [
    'glock',
    'glass',
    'bassoon',
    'chimes',
    'vibes',
    'sleigh',
    'harp',
    'violins',
    'musicbox',
    'cello',
    'wind',
    'ticks',
    'triangle',
    'horn',
    'choir',
    'heart',
    'swell',
    'theremin',
  ],

  // The last third: the sleigh bells and the bassoon pick up and a deeper chord holds under the glass.
  finale: [
    line('bass_pizz', 35, 0.4, ['z . . . z . . . z . . . z . . .']),
    line('syn_vox_aah', 47, 0.25, ['a+c - - - - - - -'], true),
  ],
  // The aurora: the bells ring the opening of the tune over a held chord, bright and wide.
  frenzy: [
    line('glock', 67, 0.5, ["5 3 5 1'", "5 3 5 1'"]),
    line('syn_bell_fm', 67, 0.35, ["5 . 3 . 5 . 1' .", "5 . 3 . 5 . 1' ."]),
    line('syn_glass', 47, 0.45, ['a+c+d - - - - - - -'], true),
    line('cymbal_crash', 0, 0.4, ['x . . . . . . .', '.']),
    line('timpani', 35, 0.5, ['r . . . . . . .', '.']),
    line('syn_vox_aah', 59, 0.4, ['c - - - - - - -'], true),
  ],

  room: GLACIER_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'syn_glass',
      lead: 'syn_bell_fm',
      pluck: 'harp',
      chime: 'glock',
      tap: 'syn_musicbox',
      knock: 'marimba',
    },
  },
};
