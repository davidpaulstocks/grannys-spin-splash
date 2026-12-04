/**
 * Desert — a caravan band in B minor at 96 BPM, unhurried, with the sway of
 * camels crossing the dunes. A bass walks the roots over a long cello drone,
 * a harp plucks the chords, and the tune is a winding flute line that curls
 * round the notes of each bar's chord round an eight-bar form (B minor, G, A,
 * B minor, G, A, home). Hand drums and finger cymbals keep the plod, an oud (a
 * plucked guitar), tabla toms, a reed pipe and camel bells fill out the
 * caravan. Eighteen musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite, the
 * jazz combo and the rhythm section), so the band costs no download.
 *
 * Line-up: bass, harp and flute first (a root, a harmony and a tune), then the
 * hand drums and the finger cymbals, so five already sound like a caravan.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DUNES_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** The flute's winding tune: scale degrees of B minor, shaped to each bar's chord (Bm, Bm, G, A, Bm, G, A, Bm). */
const CARAVAN_TUNE: Bars = [
  '5 - 3 5 6 5 3 -',
  '3 - 2 - 1 - . .',
  "6 - 1' - 3' - 1' -",
  "7 - 2' 4' 2' - 7 -",
  '5 - 3 5 6 5 3 -',
  "6 - 1' - 3' 2' 1' 7",
  "7 - 2' - 4' 2' 7 -",
  "1' - 5 - 3 - 1 -",
];

/** The tune with only its landing notes: what the flute plays while its spinner is still slow. */
const CARAVAN_LIGHT: Bars = ['5 3', '3 1', "6 3'", "7 4'", '5 3', "6 3'", "7 4'", "1' 1"];

export const DESERT_SCORE: Score = {
  id: 'desert',
  bpm: 96,
  tonic: 'B',
  mode: 'minor',
  chords: ['Bm', 'Bm', 'G', 'A', 'Bm', 'G', 'A', 'Bm'],
  swing: 0,

  bed: [
    line('cello_sus', 35, 0.14, ['z - - -'], true),
    line('bass_pizz', 35, 0.28, ['z . . .']),
    line('triangle', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the plod: a root, a harmony, a tune ─────────
    struck('bass', 'Caravan Bass', 'bass_pizz', 35, 1.0, ['z . . z . . f .', 'z . . z . . z .'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 47, 0.4, ['. . f . . . o .']),
      sprayFloor: 47,
    }),
    struck('harp', 'Plucked Harp', 'harp', 47, 0.75, ['r f o f r f o f'], {
      icon: 'harp',
      light: ['r . o .'],
      ornament: line('harp', 71, 0.3, ['. . . . c . . .']),
    }),
    held('flute', 'Desert Flute', 'flute_sus', 60, 0.85, CARAVAN_TUNE, {
      light: CARAVAN_LIGHT,
      ornament: line('flute_stac', 72, 0.3, ['. . . . . . c .']),
    }),
    struck('hands', 'Hand Drums', 'conga', 0, 0.8, ['x . x? x . x . x?'], {
      icon: 'congas',
      light: ['x . . x'],
    }),
    struck('fingers', 'Finger Cymbals', 'triangle', 0, 0.5, ['. x . x? . x . x?'], {
      icon: 'tambourine',
      light: ['. x . x?'],
    }),

    // ── The rest of the caravan ──────────────────────────────────────────
    struck('oud', 'Oud', 'jazz_guitar', 52, 0.55, ['r . f . o . f .'], {
      icon: 'acoustic_guitar',
      light: ['r . . . f . . .'],
    }),
    held('drone', 'Drone Cello', 'cello_sus', 35, 0.55, ['z - - - - - - -'], {
      icon: 'cello',
      light: ['z -'],
    }),
    struck('tabla', 'Tabla Toms', 'tom_hi', 0, 0.55, ['. . x . . x . .', '. . x . . . x x'], {
      icon: 'tom_toms',
      light: ['. . x .'],
    }),
    struck('framedrum', 'Frame Drum', 'bass_drum', 0, 0.8, ['x . . . . . x .'], {
      light: ['x . . .'],
    }),
    held('reed', 'Reed Pipe', 'clarinet_sus', 55, 0.45, ['. . . . t - f -', '. . t - f - o -'], {
      icon: 'clarinet',
      light: ['. . . . t - - -'],
    }),
    held('violin', 'Desert Violin', 'violin_sus', 62, 0.45, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('shaker', 'Sand Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('marimba', 'Sand Marimba', 'marimba', 60, 0.45, ['r . f . o . f .'], {
      light: ['r . . . f . . .'],
    }),
    struck('bells', 'Star Bells', 'glock', 77, 0.4, ['d . . . . . c .', '. . . . . . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck('bassoon', 'Camel Bassoon', 'bassoon_stac', 47, 0.55, ['r . . r . . f .'], {
      light: ['r . . .'],
    }),
    held('horn', 'Dune Horn', 'horn_sus', 50, 0.45, ['a+c - - - b+c - - -'], {
      light: ['a -'],
    }),
    struck('camelbells', 'Camel Bells', 'sleighbells', 0, 0.4, ['x? x? x? x?'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
  ],

  lineup: [
    'bass',
    'harp',
    'flute',
    'hands',
    'fingers',
    'oud',
    'drone',
    'tabla',
    'framedrum',
    'reed',
    'violin',
    'tambourine',
    'shaker',
    'marimba',
    'bells',
    'bassoon',
    'horn',
    'camelbells',
  ],

  // The last third: spiccato strings, hand drums and tambourine quicken the caravan's step.
  finale: [
    line('violin_spic', 67, 0.4, ['a c b c a c b c']),
    line('conga', 0, 0.5, ['x . x? x . x x? .']),
    line('tambourine', 0, 0.3, ['x x? x x? x x? x x?']),
  ],
  frenzy: tuttiFrenzy(60, 72, 36),

  // Open sand under a big sky, nearly dry; the caravan's own drums, bells and flute play the set pieces.
  room: DUNES_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      lead: 'flute_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
