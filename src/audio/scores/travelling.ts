/**
 * Granny's travelling theme: the music of the map and the menus (and the pause screen), the piece that
 * plays whenever Granny is between places and the band of a place is out of earshot. It is meant to
 * make you want to set off: gentle, warm, unhurried, a storybook map unrolling. G major at 90 BPM, four
 * to the bar, the Garden's own eight bars of chords, so it loops without a seam into the tune the whole
 * game plays.
 *
 * Rule 7 of docs/BANDS.md, one tune, always there: a music box sings Granny's theme whole from the first
 * bar to the last, and nothing else carries a different tune. Under it a harp rocks through the chord in
 * eighths, a viola holds the chord, a plucked bass lands on the beats, a shaker breathes on the off-beats
 * and a kalimba drops a bright note at the end of every other bar. Every seat is meant to play at once
 * (the map drives them all at full charge), so there is no `suspendUntilFull`, no fullness filter, and
 * no Splash Frenzy: only the finale and frenzy lines the type needs, left empty.
 *
 * Written only for instruments the game already has (recordings in the orchestra's sprite, and two
 * synthesised voices), so it costs no download.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MEADOW_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_LIGHT } from './theme';

/** The harp rocks up and down through the chord's three close tones, eight eighths to the bar. */
const HARP_FIGURE: Bars = [
  'a b c d c b c b',
  'a b c d c b c b',
  'a b c d c b c b',
  'a b c d c b c d',
  'a b c d c b c b',
  'a b c d c b c b',
  'a b c d c b c b',
  'a b c d c b c d',
];
/** The bass lands on the chord's bass note on one and its fifth on three, and walks home at the end of each half. */
const BASS_BEATS: Bars = [
  'z . f .',
  'z . f .',
  'z . f .',
  'z . f t',
  'z . f .',
  'z . f .',
  'z . f .',
  'z . f z',
];
/** The shaker is a breath on every off-beat, nothing on the beats. */
const SHAKER_BREATH: Bars = ['. x? . x? . x? . x?'];
/** The kalimba's bright note, an octave above the chord's root, at the end of every other bar. */
const KALIMBA_SPARKLE: Bars = [
  ". . . . . . r' .",
  '.',
  ". . . . . . t' .",
  '.',
  ". . . . . . f' .",
  '.',
  ". . . . . . r' o",
  '.',
];
/** The viola holds the chord, one note a bar, the whole way through. */
const VIOLA_CHORD: Bars = ['a+c - - -'];

export const TRAVELLING_SCORE: Score = {
  id: 'travelling',
  bpm: 90,
  tonic: 'G',
  mode: 'major',
  // The Garden's own progression: the theme sits on it exactly as it does everywhere else.
  chords: ['G', 'D/F#', 'Em7', 'Cmaj7', 'G/B', 'Em7', 'Am7 C', 'Dsus4 D'],
  swing: 0,
  // Levelled by the offline render (`__renderBands`) to about 60% of the Garden's opening four.
  trim: 0.93,

  // The harmonic floor, very quiet: a soft held fifth and a root a bar.
  bed: [line('viola_sus', 43, 0.1, ['r - - -'], true)],

  seats: [
    // The tune, whole, on the music box.
    struck('tune', 'Music Box', 'syn_musicbox', 67, 0.6, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
      ornament: line('syn_musicbox', 79, 0.12, GRANNY_THEME_LIGHT),
    }),
    // The harp figure under it.
    struck('harp', 'Harp', 'harp', 43, 0.45, HARP_FIGURE, {
      light: ['a . c .'],
    }),
    held('pad', 'Viola', 'viola_sus', 55, 0.3, VIOLA_CHORD, {
      light: ['b -'],
    }),
    struck('bass', 'Bass', 'bass_pizz', 31, 0.55, BASS_BEATS, {
      light: ['z . . .'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.22, SHAKER_BREATH, {
      light: ['. x? . .'],
    }),
    struck('sparkle', 'Kalimba', 'syn_kalimba', 67, 0.3, KALIMBA_SPARKLE, {
      light: ['.'],
    }),
    // A flute plays the tune's two-notes-a-bar outline two octaves below, so the tune has a warm shadow.
    held('shadow', 'Flute', 'flute_sus', 55, 0.18, GRANNY_THEME_LIGHT, {
      light: ['5 .'],
    }),
  ],

  lineup: ['tune', 'harp', 'pad', 'bass', 'shaker', 'sparkle', 'shadow'],

  // A holding piece has no last third and no Splash Frenzy.
  finale: [],
  frenzy: [],

  room: MEADOW_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'triangle',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      chime: 'glock',
    },
  },
};
