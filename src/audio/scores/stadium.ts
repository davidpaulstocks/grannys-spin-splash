/**
 * Football Stadium: samba batucada in A major at 132 BPM, felt in two, with the
 * crowd singing Granny's theme.
 *
 * Rewritten 2026-12-08. A batucada is a drum band, and what makes it samba is a
 * stack of interlocking cells, each one simple, none of them on the same beat:
 *
 *  - The surdo, the big bass drum, never plays on one. It mutes the first beat
 *    and booms on two and four (the "second beat" of the samba's 2/4), so the
 *    whole band leans forward onto it.
 *  - The caixa (snare) runs sixteenths all bar long, with the accents falling
 *    off the beat, and the tamborim only ticks the 3-3-2 on claves, so the
 *    caixa is the one busy part.
 *  - The agogo is two pitches of bell, the high one on the 3-3-2 and the low
 *    one filling in under it. The bass plays that 3-3-2 too (root, root, fifth).
 *  - The apito, the whistle, doubles the tune an octave above the crowd.
 *
 * The tune keeps its notes and each bar's first note and drops them onto the
 * samba's 3-3-2 (steps 0, 3, 6, 8, 11) instead of the Garden's even eighths, so
 * it syncs against the surdo the way a terrace song does. The crowd sing it in
 * "aah"; a second crowd comes in under them a third above for the last four
 * bars; brass stabs answer in the gaps; and `syn_crowd` swells into bars 4 and
 * 8, the end of each chorus.
 *
 * The chords are the bossa-samba turnaround: A, F sharp minor seventh, B minor
 * seventh, E seventh, A sixth, D, B minor seventh into E seventh, and home.
 *  *
 * Line-up: surdo, caixa, agogo and the whistle first, so four players are
 * already a street band tuning up, the whistle already blowing the tune.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { STADIUM_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The crowd's chorus: the theme on the samba's 3-3-2. Bar 4 holds its last note for the brass to answer round. */
const CROWD_TUNE: Bars = [
  "5 - - 3 - - 5 - 1' - - 5 - - . .",
  "7 - - 6 - - 5 - 2' - - 5 - - . .",
  "3' - - 2' - - 1' - 7 - - 6 - - . .",
  "6 - - 1' - - 6 - 5 - - - - - - -",
  "5 - - 3 - - 5 - 1' - - 3' - - . .",
  "3' - - 1' - - 7 - 6 - - 5 - - . .",
  "6 - - 5 - - 6 - 1' - - 3' - - . .",
  "2' - - - - - 1' - 7 - - 2' - - - -",
];
/** What the crowd sings when it is only just waking up: the bar's first note held, then the one on beat three. */
const CROWD_LIGHT: Bars = [
  "5 - - - 1' - - -",
  "7 - - - 2' - - -",
  "3' - - - 7 - - -",
  '6 - - - 5 - - -',
  "5 - - - 3' - - -",
  "3' - - - 6 - - -",
  "6 - - - 3' - - -",
  "2' - - - 2' - - -",
];
/** The second crowd waits out the first half, then sings the theme a third above on the downbeats. */
const CROWD_ABOVE: Bars = [
  '.',
  '.',
  '.',
  '.',
  "7 - - 5 - - 7 - 3' - - 3' - - . .",
  "5' - - 3' - - 2' - 1' - - 7 - - . .",
  "1' - - 7 - - 1' - 3' - - 5' - - . .",
  "4' - - - - - 3' - 2' - - 4' - - - -",
];
/** The whistle doubles the crowd's tune an octave above, every bar, so the tune is always there. */
const APITO: Bars = CROWD_TUNE;
/** The piccolo doubles the tune an octave up for the second half. */
const PICCOLO: Bars = ['.', '.', '.', '.', ...CROWD_TUNE.slice(4)];
/** The brass answer the crowd in the gaps: a chord stab on the last beat of the first three bars of each half. */
const STABS: Bars = [
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . a!+b!+c! . . .',
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . . . a!+b!+c! .',
  '. . . . . . . . . . . . a!+b!+c! - - -',
];

/** The caixa: running sixteenths, accents falling off the beat. */
const CAIXA = 'x! x? x? x? x? x! x? x? x! x? x? x? x? x! x? x?';
const CAIXA_FILL = 'x! x? x? x? x? x! x? x? x x x x x! x! x! x!';
/** The bass: root, root, fifth on the 3-3-2, twice a bar. */
const BASS = 'z . . z . . f . z . . z . . f .';
/** The guitar holds the chord's place: a bass note on one, a chord on three. */
const VIOLAO = 'z . . . . . . . a+b+c . . . . . . .';
const VIOLAO_TURN = 'z . . . . . . . a+b+c . . . . . a+b+c .';
/** The cavaquinho strums the chord on the off-beats only. */
const CAVACO = '. . a+c . . . a+c . . . a+c . . . a+c .';
/** The cuica's squeak: a rising slide on the last beat of every second bar. */
const CUICA: Bars = [
  '.',
  '. . . . . . . . . . . . 3 4 5 6',
  '.',
  ". . . . . . . . . . . . 5 6 7 1'",
  '.',
  '. . . . . . . . . . . . 3 4 5 6',
  '.',
  ". . . . . . . . . . . . 5 6 7 1'",
];

const STADIUM_WIDE_FILTER = { closedHz: 800, openHz: 17000 } as const;

export const STADIUM_SCORE: Score = {
  id: 'stadium',
  bpm: 132,
  tonic: 'A',
  mode: 'major',
  chords: ['A', 'F#m7', 'Bm7', 'E7', 'A6', 'D', 'Bm7 E7', 'A'],
  swing: 0,
  fx: { fullness: STADIUM_WIDE_FILTER },
  trim: 1,

  bed: [
    line('syn_kick_808', 0, 0.25, ['x? . . . x . . . x? . . . x . . .']),
    line('shaker', 0, 0.1, ['x? x x? x x? x x? x x? x x? x x? x x? x']),
    line('syn_crowd', 0, 0.06, ['x - - - - - - -']),
  ],

  seats: [
    struck('surdo', 'Surdo', 'syn_kick_808', 0, 1.0, ['x? . . . x! . . . x? . . . x! . . .'], {
      icon: 'bass_drum',
      light: ['. . . . x . . .', '. . . . x . . .'],
      spray: 'timpani',
      ornament: line('syn_tom', 0, 0.45, ['.', '.', '.', '. . . . . . . . . . . . x x x x']),
    }),
    struck('caixa', 'Caixa', 'snare_kit', 0, 0.55, [CAIXA, CAIXA, CAIXA, CAIXA_FILL], {
      icon: 'snare_drum',
      light: ['x . . . x . . .'],
    }),
    struck('agogo', 'Agogo Bells', 'cowbell', 0, 0.65, ['x . . x . . x . x . . x . . x .'], {
      icon: 'cowbell',
      light: ['x . . . x . . .'],
      with: [line('syn_cowbell', 0, 0.5, ['. . x . . x . . . . x . . x . .'])],
    }),
    held('whistle', 'Referee Whistle', 'syn_whistle', 69, 0.55, APITO, {
      icon: 'tin_whistle',
      light: CROWD_LIGHT,
    }),
    struck('bass', 'Bass Guitar', 'ebass_stac', 33, 0.7, [BASS], {
      icon: 'bass_guitar',
      light: ['z . . . . . . .'],
      sprayFloor: 45,
    }),
    held('crowd', 'The Crowd', 'syn_vox_aah', 57, 1.0, CROWD_TUNE, {
      icon: 'speaking_trumpet',
      light: CROWD_LIGHT,
      ornament: line('syn_vox_aah', 45, 0.4, ['5 - - - - - - -', '4 - - - - - - -']),
    }),
    struck(
      'violao',
      'Seven-String Guitar',
      'jazz_guitar',
      45,
      0.4,
      [VIOLAO, VIOLAO, VIOLAO, VIOLAO_TURN],
      {
        icon: 'acoustic_guitar',
        light: ['z . . . a+b+c . . .'],
      },
    ),
    struck('tamborim', 'Tamborim', 'claves', 0, 0.35, ['x . . x . . x . x . . x . . x .'], {
      icon: 'anvil',
      light: ['x . . x . . x .'],
    }),
    struck('brass', 'Brass Stabs', 'syn_brass', 57, 0.5, STABS, {
      icon: 'trumpet',
      light: ['.', '.', '.', 'a+c . . .', '.', '.', '.', 'a+c . . .'],
    }),
    struck('pandeiro', 'Pandeiro', 'tambourine', 0, 0.3, ['x . . . x . . . x . . . x . . .'], {
      light: ['x . . . x . . .'],
    }),
    struck('cavaco', 'Cavaquinho', 'syn_banjo', 57, 0.4, [CAVACO], {
      icon: 'banjo',
      light: ['a+c . . . a+c . . .'],
    }),
    held('cuica', 'Cuica', 'syn_theremin', 69, 0.35, CUICA, {
      icon: 'theremin',
      light: ['.'],
    }),
    held('crowd2', 'The Terraces', 'syn_vox_ooh', 60, 0.5, CROWD_ABOVE, {
      icon: 'robot_singer',
      light: [
        '.',
        '.',
        '.',
        '.',
        '7 - - - - - - -',
        "5' - - - - - - -",
        "1' - - - - - - -",
        "4' - - - - - - -",
      ],
    }),
    struck(
      'swell',
      'Roaring Stand',
      'syn_crowd',
      0,
      0.5,
      ['.', '.', '.', 'x - - - - - - -', '.', '.', '.', 'x - - - - - - -'],
      {
        icon: 'speaking_trumpet',
        light: ['.'],
      },
    ),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      45,
      0.6,
      [
        'r . . . . . . . f . . . . . r .',
        'r . . . . . . . f . . . . . r .',
        's . . . . . . . f . . . . . r .',
        'r . . . . . . . f . . . . . r .',
      ],
      {
        light: ['r . . . f . . .'],
      },
    ),
    struck(
      'repique',
      'Repique',
      'tom_hi',
      0,
      0.55,
      ['.', '.', '.', '. . . . . . . . x x x . x x . x'],
      {
        icon: 'tom_toms',
        light: ['.'],
        with: [line('tom_lo', 0, 0.45, ['x . . . . . . .', '.', 'x . . . . . . .', '.'])],
      },
    ),
    held('flute', 'Piccolo', 'flute_stac', 69, 0.4, PICCOLO, {
      light: ['.'],
    }),
    struck('ganza', 'Reco-reco', 'shaker', 0, 0.4, ['x x? x x? x x? x x? x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
  ],

  lineup: [
    'surdo',
    'caixa',
    'agogo',
    'whistle',
    'bass',
    'crowd',
    'violao',
    'tamborim',
    'brass',
    'pandeiro',
    'cavaco',
    'cuica',
    'crowd2',
    'swell',
    'trombone',
    'repique',
    'flute',
    'ganza',
  ],

  // The last third: the repique rolls, the agogo and the whistle fill every gap and the crowd roars.
  finale: [
    line('tom_hi', 0, 0.4, ['x x x . x x . x x x x . x x . x']),
    line('syn_whip', 0, 0.3, ['.', '.', '.', 'x . . . . . . .']),
    line('syn_crowd', 0, 0.25, ['x - - - - - - -']),
    line('syn_whistle', 69, 0.35, ['.', '5 . 5 . 5 - - -', '.', "1' . 1' . 1' - - -"], true),
  ],
  // Carnival: the whole bateria pounds, brass hits the chord and the crowd sings the hook in octaves.
  frenzy: [
    line('syn_vox_aah', 57, 0.55, ["5 - - 5 - - 5 - 1' - - 1' - - 1' -"], true),
    line('syn_brass', 57, 0.5, ['a+b+c! . . a+b+c! . . a+b+c! . a+b+c! . . a+b+c! . . a+b+c! .']),
    line('syn_kick_808', 0, 0.75, ['x . . . x . . . x . . . x . . .']),
    line('snare_kit', 0, 0.4, [CAIXA]),
    line('syn_crowd', 0, 0.3, ['x - - - - - - -']),
    line('syn_whistle', 81, 0.3, ['1 . 1 . 1 - - -'], true),
  ],

  // A huge open bowl that swallows the sound and gives it back.
  room: STADIUM_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'syn_riser',
      crash: 'cymbal_crash',
      shimmer: 'tambourine',
      ting: 'cowbell',
      boom: 'syn_kick_808',
      thump: 'bass_drum',
      bass: 'ebass_stac',
      sustain: 'syn_brass',
      pad: 'syn_vox_aah',
      lead: 'syn_whistle',
      pluck: 'syn_banjo',
      chime: 'glock',
      tap: 'xylo',
      knock: 'syn_vox_ooh',
    },
  },
};
