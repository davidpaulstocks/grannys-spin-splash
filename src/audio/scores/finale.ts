/**
 * The Grand Finale: all twenty-five bandleaders on one stage, playing Granny's theme (docs/BANDS.md,
 * rule 7). G major at 112, four to the bar, the Garden's own chord progression, so it is the tune
 * the whole game has been playing, finally with everybody in.
 *
 * One tune, always there. The Garden's frog sings it whole on the flute, the loudest pitched thing
 * on the stage. The others who can carry a tune carry THAT tune: the sax and the marimba an octave
 * below, the music box, the bells' neighbours and the theremin an octave above, the steel pan, the
 * robot and the keytar in unison, the fiddle and the keytar a third above in the second half. The
 * rest keep out of its way: a bass on the beats, one guitar on the roots, one chord held, one
 * playing the off-beats, one drum for the pulse and a few shakes and crashes.
 *
 * The seats are the bandleaders, in the order they were rescued on the map (`lineup`), so the first
 * four are act one: the frog's tune, the cat's chord and soft kick, the beaver's bass and the bear's
 * music box on the tune an octave up. Every seat id is its world's id.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CURTAIN_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_LIGHT, GRANNY_THEME_THIRD_ABOVE } from './theme';

/** The theme for the first half and then a third above it, for the voices that harmonise at the end. */
const THEME_THEN_THIRDS: Bars = [...GRANNY_THEME.slice(0, 4), ...GRANNY_THEME_THIRD_ABOVE.slice(4)];
/** The first note of each bar of the theme: what the lightest voices play. */
const THEME_FIRST_NOTES: Bars = GRANNY_THEME_LIGHT.map((bar) => `${bar.split(' ')[0] ?? '1'} .`);
/** The bells sparkle above the tune once every four bars. */
const BELL_SPARKLE: Bars = [
  ". . f . r' . . t",
  '.',
  ". . . . t' . . f",
  '.',
  ". . f . r' . . t",
  '.',
  ". . . . t' . o .",
  '.',
];

export const FINALE_SCORE: Score = {
  id: 'finale',
  bpm: 112,
  tonic: 'G',
  mode: 'major',
  chords: ['G', 'D/F#', 'Em7', 'Cmaj7', 'G/B', 'Em7', 'Am7 C', 'Dsus4 D'],
  swing: 0,
  fx: { fullness: { closedHz: 1500, openHz: 16000 } },

  bed: [
    line('viola_sus', 55, 0.18, ['a+c - a+c -'], true),
    line('harp', 43, 0.3, ['r . . .']),
    line('shaker', 0, 0.16, ['x? x? x? x?']),
  ],

  seats: [
    // ── Act one: the tune, a chord with a soft kick, a bass, the tune an octave up ──
    held('garden', 'Fern the Frog', 'flute_sus', 67, 0.85, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
      // At full speed the frog is joined by itself an octave up, on the outline of the tune.
      ornament: line('flute_sus', 79, 0.3, GRANNY_THEME_LIGHT, true),
    }),
    held('kitchen', 'Chester the Cat', 'tenor_sus', 55, 0.5, ['a+b - - -'], {
      light: ['b -'],
      with: [line('kick_soft', 0, 0.5, ['x . . . x . . .'])],
    }),
    struck('workshop', 'Barney the Beaver', 'jazz_guitar', 43, 0.75, ['z . . . f . . z'], {
      light: ['z . . .'],
      drive: 0.3,
      sprayFloor: 55,
    }),
    struck('toyshop', 'Teddy the Bear', 'syn_musicbox', 79, 0.4, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),

    // ── The rest of the stage, in the order they were rescued ──
    struck('funfair', 'Max the Monkey', 'cymbal_crash', 0, 0.3, ['x . . .', '.', '.', '.'], {
      light: ['x . . .', '.', '.', '.'],
    }),
    held('disco', 'Flora the Flamingo', 'syn_lead_saw', 67, 0.35, THEME_THEN_THIRDS, {
      light: GRANNY_THEME_LIGHT,
    }),
    struck('bowling', 'Bruno the Bulldog', 'bass_pizz', 31, 0.78, ['z . . . f . . z'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 43, 0.4, ['z . . . f . . z']),
      sprayFloor: 43,
    }),
    struck('office', 'Oswald the Owl', 'vibes', 55, 0.4, ['r . f . o . f .'], {
      light: ['r . . .'],
    }),
    struck('stadium', 'Leo the Lion', 'bass_drum', 0, 0.75, ['x . . . x? . . .'], {
      light: ['x . . .'],
    }),
    struck('cricket', 'Clive the Cricket', 'syn_steelpan', 67, 0.4, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),
    struck('car', 'Sadie the Sheepdog', 'syn_keys_fm', 55, 0.35, ['. a+c . a+c . a+c . a+c'], {
      light: ['. a+c . .'],
    }),
    struck('train', 'Basil the Badger', 'syn_banjo', 55, 0.4, ['. a+b . c . a+b . c'], {
      light: ['. b . b'],
    }),
    struck('saloon', 'Ada the Armadillo', 'jazz_guitar', 50, 0.35, ['a+b+c . . . a+b+c . . .'], {
      light: ['a+b+c . . .'],
    }),
    struck('desert', 'Cora the Camel', 'conga', 0, 0.5, ['. . x . . x? x .'], {
      light: ['. . x .'],
    }),
    struck('jungle', 'Tilly the Toucan', 'syn_kalimba', 79, 0.35, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),
    struck('dino', 'Dexter the Dinosaur', 'marimba', 55, 0.5, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),
    struck('beach', 'Cleo the Crab', 'shaker', 0, 0.35, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('speedboat', 'Sully the Seal', 'jazz_guitar', 50, 0.4, ['a . a . a . a .'], {
      light: ['a . . .'],
      drive: 0.55,
    }),
    held('ship', 'Polly the Parrot', 'violin_sus', 67, 0.45, THEME_THEN_THIRDS, {
      light: GRANNY_THEME_LIGHT,
    }),
    struck('sea', 'Olive the Octopus', 'glock', 72, 0.4, BELL_SPARKLE, {
      light: ['.', '.', '.', ". . . . t' . . ."],
    }),
    struck('castle', 'Hugo the Hedgehog', 'flute_stac', 67, 0.3, GRANNY_THEME_LIGHT, {
      light: THEME_FIRST_NOTES,
    }),
    held('haunted', 'Bertie the Bat', 'syn_theremin', 79, 0.28, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),
    held('mountains', 'Gus the Goat', 'syn_accordion', 55, 0.45, ['a+c - a+c -'], {
      light: ['b -'],
    }),
    struck('antarctica', 'Pippa the Penguin', 'xylo', 79, 0.3, GRANNY_THEME_LIGHT, {
      light: THEME_FIRST_NOTES,
    }),
    held('space', 'Robbie the Robot', 'syn_robot', 67, 0.5, GRANNY_THEME, {
      light: GRANNY_THEME_LIGHT,
    }),
  ],

  lineup: [
    'garden',
    'kitchen',
    'workshop',
    'toyshop',
    'funfair',
    'disco',
    'bowling',
    'office',
    'stadium',
    'cricket',
    'car',
    'train',
    'saloon',
    'desert',
    'jungle',
    'dino',
    'beach',
    'speedboat',
    'ship',
    'sea',
    'castle',
    'haunted',
    'mountains',
    'antarctica',
    'space',
  ],

  // The last third: the fiddles break into running eighths, the timpani and tambourine drive, the horn calls.
  finale: [
    line('violin_spic', 67, 0.35, ['a c b c a c b c']),
    line('timpani', 36, 0.5, ['r . . r . . r .']),
    line('tambourine', 0, 0.3, ['x x? x x? x x? x x?']),
    line('horn_sus', 50, 0.35, ['b - - - c - - -'], true),
  ],
  // Splash Frenzy: a trumpet fanfare, bells running up the scale, the whole deck of drums, a cheer and the crowd.
  frenzy: [
    line('trumpet_stac', 60, 0.55, ["r . r r f . . . o . o o f' . . ."]),
    line('glock', 72, 0.34, ["a b c d a b c d a' b' c' d' a' b' c' d'"]),
    line('snare', 0, 0.4, ['x x? x? x x x? x? x x x? x? x x x? x x']),
    line('bass_drum', 0, 0.8, ['x x x x']),
    line('timpani', 36, 0.55, ['r . r . f, . r .']),
    line('syn_shout_hey', 0, 0.5, ['x . . . x . . .']),
    line('syn_crowd', 0, 0.35, ['x - - - - - - -']),
  ],

  // The stage in front of the curtain; the orchestra's set pieces with bells and a sleigh-bell shimmer.
  room: CURTAIN_ROOM,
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
