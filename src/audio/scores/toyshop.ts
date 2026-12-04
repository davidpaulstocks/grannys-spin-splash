/**
 * Toy Shop — a music-box band in C major at 108 BPM, dainty and wound-up like
 * a parade of tin soldiers. A pizzicato bass ticks along the roots, a toy
 * piano (the piano, played high) plinks the chords, and the tune is a
 * glockenspiel music box, a lullaby that skips up and down each bar's chord
 * round an eight-bar form (C, A minor, F, G, C, F, G, C). A snare drums for the
 * soldiers, a clarinet pipes up, and pizzicato violins, a xylophone, a
 * rocking horse and the rest of the toy box join in. Eighteen musicians for
 * the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: pizzicato bass, toy piano and music box first (a root, a harmony
 * and a tune), then the toy drum and the clarinet, so five already sound like
 * a toy shop.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { TOY_SHOP_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The music box's lullaby: scale degrees of C major, shaped to each bar's chord (C, Am, F, G, C, F, G, C). */
const MUSIC_BOX: Bars = [
  '1 . 3 . 5 . 3 .',
  "3 . 6 . 1' . 6 .",
  "4 . 6 . 1' . 6 4",
  "5 . 7 . 2' . 7 5",
  "5 . 3 . 5 . 1' .",
  "6 . 4 . 6 . 1' .",
  "7 . 5 . 2' . 7 .",
  "1' . 5 . 3 . 1 .",
];

/** The lullaby with only its landing notes: what the music box plays while its spinner is still slow. */
const MUSIC_BOX_LIGHT: Bars = [
  '1 . . . 5 . . .',
  "3 . . . 1' . . .",
  "4 . . . 1' . . .",
  "5 . . . 2' . . .",
  "5 . . . 1' . . .",
  "6 . . . 1' . . .",
  "7 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const TOYSHOP_SCORE: Score = {
  id: 'toyshop',
  bpm: 108,
  tonic: 'C',
  mode: 'major',
  chords: ['C', 'Am', 'F', 'G', 'C', 'F', 'G', 'C'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.35,

  bed: [
    line('piano', 72, 0.12, ['a+c . . .']),
    line('cello_pizz', 36, 0.3, ['z . . .']),
    line('triangle', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the soldiers' beat: a root, a harmony, a tune ──
    struck(
      'bass',
      'Pizzicato Bass',
      'cello_pizz',
      36,
      1.0,
      ['z . . . f . . .', 'z . . . f . z .'],
      {
        icon: 'cello',
        light: ['z . . .'],
        ornament: line('bass_pizz', 31, 0.4, ['z . . . . . f .']),
        sprayFloor: 48,
      },
    ),
    struck('piano', 'Toy Piano', 'piano', 72, 0.65, ['a+c . . . a+c . . .'], {
      light: ['a+c . . .'],
      ornament: line('piano', 84, 0.25, ['. . c . . . d .']),
    }),
    struck('musicbox', 'Music Box', 'glock', 72, 0.8, MUSIC_BOX, {
      light: MUSIC_BOX_LIGHT,
      ornament: line('glock', 84, 0.3, ['. . . . . . c .']),
    }),
    struck('drum', 'Toy Drum', 'snare', 0, 0.75, ['x . x . x . x x'], {
      light: ['x . x .'],
    }),
    struck(
      'clarinet',
      'Clarinet',
      'clarinet_stac',
      58,
      0.6,
      ['. . r . . . f .', '. . t . . . r .'],
      {
        light: ['. . r .'],
      },
    ),

    // ── The rest of the toy box ──────────────────────────────────────────
    struck('violins', 'Plucky Violins', 'violin_pizz', 62, 0.5, ['a . c . b . c .'], {
      icon: 'violin',
      light: ['a . . . b . . .'],
    }),
    struck('xylo', 'Wooden Xylophone', 'xylo', 72, 0.5, ['. . . . c . b .', '. . . . b . a .'], {
      icon: 'marimba',
      light: ['. . . . c . . .'],
    }),
    struck('triangle', 'Tiny Triangle', 'triangle', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . .'],
    }),
    struck('windup', 'Wind-Up Key', 'sleighbells', 0, 0.4, ['x? x? x? x?'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
    struck(
      'trumpet',
      'Toy Trumpet',
      'trumpet_stac',
      72,
      0.5,
      ['r . . r f . . .', 'o . . f r . . .'],
      {
        light: ['r . . . . . . .'],
      },
    ),
    struck('horse', 'Rocking Horse', 'claves', 0, 0.55, ['x . x x . x . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    held('flute', 'Toy Whistle', 'flute_sus', 72, 0.45, ['. . . . . . . .', 'c - - - b - - -'], {
      icon: 'flute',
      light: ['. .', 'c -'],
    }),
    struck('tindrum', 'Tin Drum', 'bass_drum', 0, 0.8, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('harp', 'Fairy Harp', 'harp', 60, 0.45, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
    }),
    struck('blocks', 'Building Blocks', 'marimba', 60, 0.5, ['r . f . o . f .'], {
      light: ['r . . . f . . .'],
    }),
    held('teddy', 'Teddy Cello', 'cello_sus', 43, 0.5, ['z - - - f - - -'], {
      icon: 'cello',
      light: ['z -'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'cymbal',
      'Cymbal Monkey',
      'cymbal_crash',
      0,
      0.45,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
  ],

  lineup: [
    'bass',
    'piano',
    'musicbox',
    'drum',
    'clarinet',
    'violins',
    'xylo',
    'triangle',
    'windup',
    'trumpet',
    'horse',
    'flute',
    'tindrum',
    'harp',
    'blocks',
    'teddy',
    'tambourine',
    'cymbal',
  ],

  // The last third: spiccato strings, a tin drum and tambourine march the parade home.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

  // A cosy shop of wood and shelves, soft and a little dark until the round opens it up; the toys' own drum and bells play the set pieces.
  room: TOY_SHOP_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'cello_pizz',
      sustain: 'clarinet_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
