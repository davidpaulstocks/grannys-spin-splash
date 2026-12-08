/**
 * Castle: a Renaissance dance in G mixolydian at 108 beats a minute, the kind
 * of bransle a village band plays for a lord in a stone hall.
 *
 * Mixolydian is G major with its seventh left natural: the F chord (the bVII)
 * stands where a modern tune would put a dominant, and nothing in the piece
 * ever cadences the modern way (no V to I). The harmony is a G drone with the
 * F leaning over it now and then, and the C a step away, in open fifths: the
 * viola and cello hold G and D under the whole piece and never move. That is
 * the signature, with the tabor drum's skipping long-short-short beat (x . x x,
 * the stroke at the start of every half bar).
 *
 * Act one is the tabor, the drone, the recorder with the tune and the lute.
 * The recorder (a staccato flute) plays Granny's theme the way early music
 * ornaments a tune: the long notes are broken with turns and mordents, little
 * three-note figures round the note (the fifth, the sixth, the fifth). In the
 * second half the shawm (an oboe, nasal and loud) joins and shadows it a fifth
 * below, note for note: the parallel fifths that make early music sound old.
 * The theme's seventh is the natural F, the mode's own colour.
 *
 * The tune is always there: the recorder plays all eight bars and ends on the
 * home note; the cornett doubles it plain an octave below, and in the second
 * half the shawm shadows it. Everything else keeps out of the way: the tabor
 * carries the rhythm, the nakers, tambourine and clapper mark beats, the lute,
 * organ and horns hold the chord, and the filter over the band opens as the
 * hall fills. The F bars are voiced in roots and fifths only.
 */

import type { Score } from '../orchestra/score.types';
import { GREAT_HALL_ROOM } from './rooms';
import { line } from './shared';
import { CASTLE_SEATS } from './castle.parts';

/** The stone hall opens up as more of the band is playing. */
const HALL_AIR = { closedHz: 800, openHz: 15000 } as const;

export const CASTLE_SCORE: Score = {
  id: 'castle',
  bpm: 108,
  tonic: 'G',
  mode: 'mixolydian',
  chords: ['G', 'G F', 'G', 'G F', 'G', 'F', 'C F', 'G'],
  swing: 0,
  // Levelled against the Garden's band by offline render.
  trim: 1.4,
  fx: { fullness: HALL_AIR },

  bed: [
    line('cello_sus', 36, 0.12, ['1+5 - - - - - - -'], true),
    line('timpani', 30, 0.2, ['r . . . . . . .', '.']),
    line('triangle', 0, 0.1, ['. . x? . . . . .']),
  ],

  seats: CASTLE_SEATS,

  lineup: [
    'tabor',
    'drone',
    'recorder',
    'lute',
    'tambourine',
    'curtal',
    'sackbut',
    'shawm',
    'cornett',
    'organ',
    'viol',
    'bassrec',
    'nakers',
    'triangle',
    'bells',
    'horn',
    'clapper',
    'cymbals',
  ],

  // The last third: the dance quickens, the nakers and the tabor drive every beat and the bells peal.
  finale: [
    line('timpani', 30, 0.5, ['r . r . r . r r']),
    line('glock', 79, 0.3, ['1 5 4 5 1 5 4 5']),
    line('tambourine', 0, 0.35, ['x x? x x? x x? x x?']),
  ],
  // Everyone in the hall dances: the horns call a hunting fifth, the drums drive and the cymbals ring.
  frenzy: [
    line('trumpet_stac', 62, 0.5, ['r . . . f . o .', 'o . f . r . . .']),
    line('tom_hi', 0, 0.5, ['x! x x x x! x x x x! x x x x! x x x!']),
    line('cymbal_crash', 0, 0.4, ['x . . . . . x .']),
    line('timpani', 30, 0.6, ['r . f, . r . f, .']),
    line('harp', 55, 0.4, ['r f o f r f o f']),
    line('oboe_sus', 67, 0.35, ['1 - - - 5 - - -'], true),
  ],

  // A stone great hall, which rings longer than the concert hall; the court's own pipes and drums play the set pieces.
  room: GREAT_HALL_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'tom_lo',
      bass: 'bassoon_stac',
      sustain: 'horn_sus',
      pad: 'oboe_sus',
      lead: 'flute_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
      knock: 'marimba',
    },
  },
};
