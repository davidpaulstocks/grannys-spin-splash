/**
 * Under the Sea: an underwater dream in F lydian at 72 beats a minute.
 *
 * Everything in this band is slow and blurred on purpose. The mode is lydian,
 * a major scale with a raised fourth (B natural), the weightless sound of
 * film music for floating: its second chord is a plain major chord a step above
 * the tonic, and the harmony never leans on a dominant that would pull the
 * music back down. The whole band goes through a slow pitch drift
 * (`fx.wobble`) and a chorus, as if heard through water, and a low-pass
 * filter over it that opens as the band fills, so the sea gets clearer as
 * more of the reef wakes up.
 *
 *  - ONE tune, eight bars, played right through by the FM bell. It is
 *    Granny's theme at half speed, each note twice as long: the first bar is
 *    the opening of the theme (C, A, C), the second reaches F and then falls
 *    through the raised B, the third repeats the first, and it climbs by thirds to
 *    G and B before it settles on F.
 *  - The vibraphone plays the same tune with it; the flute joins an octave up
 *    and the clarinet a third under it in the second half. Nobody else
 *    plays a melody except one whale: the theremin's low song, a single note
 *    held for a bar here and there, only where the tune is itself holding a long note.
 *  - Everything else stays under: a sub bass on the chord's root, the harp
 *    rolling each chord up and down in slow quarter-notes, a glass pad holding
 *    the chord, the cello holding the root, bubbles that blip up the scale
 *    now and then.
 *
 * Harmony: F major seventh, G, F major seventh, A minor seventh, D minor seventh,
 * G, E minor seventh to C major seventh, F major seventh.
 *
 * Line-up: the sub bass, the harp, the bell and the glass pad.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { REEF_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The tune, in scale degrees of F lydian (F G A B C D E): the theme's first bar at half speed. */
const TIDE: Bars = [
  '5 - - - 3 - 5 -',
  "1' - - - 6 - 4 -",
  '5 - - - 3 - 5 -',
  '7 - - - 5 - 3 -',
  "6 - 5 - 6 - 1' -",
  "2' - - - 4' - 2' -",
  "2' - 4' - 5' - 7 -",
  "1' - - - - - - -",
];
/** A note a beat: what a barely-spinning bell plays of it. */
const TIDE_OUTLINE: Bars = [
  '5 3 5 3',
  "1' 6 4 6",
  '5 3 5 3',
  '7 5 3 5',
  "6 5 6 1'",
  "2' 4' 2' 4'",
  "2' 4' 5' 7",
  "1' - - -",
];
/** The clarinet a third under the tune in the second half. */
const CLARINET_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  '4 - 3 - 4 - 6 -',
  "7 - - - 2' - 7 -",
  "7 - 2' - 3' - 5 -",
  '1 - - - - - - -',
];
/** The flute an octave above it, in the second half. */
const FLUTE_OCTAVE: Bars = ['.', '.', '.', '.', ...TIDE.slice(4)];

/** The whale: a low single note held under the tune's long notes. */
const WHALE: Bars = [
  '.',
  '3 - - - - - - -',
  '.',
  '.',
  '6 - - - - - - -',
  '.',
  '.',
  '1 - - - - - - -',
];
/** A bubble drifts up the chord now and then. */
const BUBBLES: Bars = [
  '.',
  '.',
  '. . . . . . . . . . a . b . c d',
  '.',
  '.',
  '.',
  '. . . . . . . . . . a . b . c d',
  '.',
];

/** A very slow drift of pitch, as if heard through water. */
const SWELL = { cents: 16, rateHz: 0.3 } as const;
/** A soft chorus that blurs every bell. */
const BLUR = { depthMs: 6, rateHz: 0.28, mix: 0.35 } as const;
/** Murky with a few creatures awake, clear water with the whole reef. */
const CLEARING_WATER = { closedHz: 700, openHz: 13000 } as const;

export const SEA_SCORE: Score = {
  id: 'sea',
  bpm: 72,
  tonic: 'F',
  mode: 'lydian',
  chords: ['Fmaj7', 'G', 'Fmaj7', 'Am7', 'Dm7', 'G', 'Em7 Cmaj7', 'Fmaj7'],
  swing: 0,
  fx: { wobble: SWELL, chorus: BLUR, fullness: CLEARING_WATER },

  bed: [
    line('syn_bass_sub', 29, 0.2, ['z - - - - - - -'], true),
    line('syn_glass', 53, 0.1, ['a+c - - - - - - -'], true),
    line('syn_wind', 0, 0.08, ['x']),
  ],

  seats: [
    // ── Act one: the reef ───────────────────────────────────────────────
    struck('sub', 'Sub Bass', 'syn_bass_sub', 29, 1.0, ['z - - - - - - -', 'z - - - - - z -'], {
      icon: 'keytar',
      light: ['z - - -'],
      sprayFloor: 41,
    }),
    struck(
      'harp',
      'Harp',
      'harp',
      41,
      0.5,
      ['a b c d c b c b', 'a b c d c b c b', 'a b c d c b c b', 'a c b d c b a b'],
      {
        light: ['a . c .'],
      },
    ),
    struck('bell', 'FM Bell', 'syn_bell_fm', 65, 1.35, TIDE, {
      icon: 'glockenspiel',
      light: TIDE_OUTLINE,
      ornament: line('syn_bell_fm', 77, 0.3, TIDE, true),
    }),
    held('glass', 'Glass Pad', 'syn_glass', 53, 0.55, ['a+b+c - - - - - - -'], {
      icon: 'synthesiser',
      light: ['a+c - - -'],
    }),

    // ── The reef wakes up ───────────────────────────────────────────────
    held('whale', 'Whale Song', 'syn_theremin', 45, 0.6, WHALE, {
      icon: 'theremin',
      light: ['.', '3 - - -', '.', '.', '6 - - -', '.', '.', '1 - - -'],
      tremolo: { rateHz: 0.6, depth: 0.3 },
    }),
    struck('bubbles', 'Bubbles', 'syn_pluck', 84, 0.45, BUBBLES, {
      icon: 'synthesiser',
      light: [
        '.',
        '.',
        '. . . . . . . . . . . . . . c d',
        '.',
        '.',
        '.',
        '. . . . . . . . . . . . . . c d',
        '.',
      ],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 65, 0.7, TIDE, {
      light: TIDE_OUTLINE,
      tremolo: { rateHz: 4, depth: 0.25 },
    }),
    struck(
      'glock',
      'Glockenspiel',
      'glock',
      77,
      0.4,
      [
        'c . . . . . . .',
        '.',
        'c . . . . . . .',
        '.',
        'c . . . . . . .',
        '.',
        'c . . . d . . .',
        'c . . . . . . .',
      ],
      {
        light: ['c . . .'],
      },
    ),
    held('cello', 'Cello', 'cello_sus', 41, 0.5, ['r - - - - - - -'], {
      light: ['r - - -'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 65, 0.6, CLARINET_THIRD, {
      light: ['.', '.', '.', '.', '4 3 4 6', "7 2' 7 7", "7 2' 3' 5", '1 - - -'],
    }),
    struck('wind', 'Ocean Breath', 'syn_wind', 0, 0.4, ['x', '.', '.', '.', 'x', '.', '.', '.'], {
      icon: 'speaking_trumpet',
      light: ['x', '.', '.', '.', '.', '.', '.', '.'],
    }),
    struck(
      'treebell',
      'Shell Chimes',
      'bell_tree',
      0,
      0.3,
      ['.', '.', 'x . . . . . . .', '.', '.', '.', 'x . . . . . . .', '.'],
      {
        icon: 'ships_bell',
        light: ['.', '.', 'x . . .', '.', '.', '.', 'x . . .', '.'],
      },
    ),
    struck('triangle', 'Triangle', 'triangle', 0, 0.3, ['x . x .'], {
      light: ['x . . .'],
    }),
    struck(
      'timpani',
      'Deep Drum',
      'timpani',
      38,
      0.6,
      ['.', '.', '.', '.', '.', '.', '.', 'r . . . . . . .'],
      {
        light: ['.', '.', '.', '.', '.', '.', '.', 'r . . .'],
      },
    ),
    held('strings', 'Strings', 'violin_sus', 65, 0.3, ['c - - - - - - -', 'b - - - - - - -'], {
      light: ['c - - -'],
    }),
    held('flute', 'Flute', 'flute_sus', 77, 0.45, FLUTE_OCTAVE, {
      light: ['.', '.', '.', '.', "6 5 6 1'", "2' 4' 2' 4'", "2' 4' 5' 7", "1' - - -"],
    }),
    struck('shaker', 'Rain Stick', 'shaker', 0, 0.25, ['x? . . . x? . . .'], {
      light: ['x . . .'],
    }),
    held('oboe', 'Oboe', 'oboe_sus', 65, 0.35, ['b - - - - - - -', 'b - - - c - - -'], {
      light: ['b - - -'],
    }),
  ],

  lineup: [
    'sub',
    'harp',
    'bell',
    'glass',
    'whale',
    'bubbles',
    'vibes',
    'glock',
    'cello',
    'clarinet',
    'wind',
    'treebell',
    'triangle',
    'timpani',
    'strings',
    'flute',
    'shaker',
    'oboe',
  ],

  // The last third: the bell's tune doubles at its full length over a rolling harp, and the deep drum beats the first count.
  finale: [
    line('harp', 53, 0.4, ['a c b d c b a c']),
    line('timpani', 38, 0.45, ['r . . . . . r .']),
    line('syn_wind', 0, 0.25, ['x', '.']),
  ],
  // The whole reef lights up: bells in a bright run over a swelling pad, the whale calls and the deep drum answers.
  frenzy: [
    line('syn_bell_fm', 65, 0.7, ["5 3 5 1' 5 3 5 1'", "6 4 6 2' 6 4 6 2'"]),
    line('syn_glass', 53, 0.4, ['a+b+c+d - - - - - - -'], true),
    line('syn_theremin', 50, 0.4, ['r - - - - - - -'], true),
    line('timpani', 38, 0.6, ['r . . . r . . .']),
    line('cymbal_swell', 0, 0.3, ['x . . . . . . .']),
    line('bell_tree', 0, 0.3, ['. . . . x . . .']),
  ],

  // A reef, hushed and watery, with a long soft reverb; its own voices play the set pieces.
  room: REEF_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_swell',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'syn_kick_808',
      bass: 'syn_bass_sub',
      sustain: 'cello_sus',
      pad: 'syn_glass',
      lead: 'syn_bell_fm',
      pluck: 'harp',
      chime: 'glock',
      tap: 'syn_bell_fm',
      knock: 'syn_kalimba',
    },
  },
};
