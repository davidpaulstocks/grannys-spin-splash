/**
 * Dinosaur Valley: a giant stomp in E phrygian at 80 beats a minute, felt in
 * half time, so the whole valley moves at the speed of something very large.
 *
 * Phrygian is the oldest-sounding mode: its second note is only a half step
 * above home, so the F chord (the bII) looms over E minor like a head coming
 * over a hill. The harmony is only those two chords, low and bare (E minor
 * and F, with a D minor to step back down), voiced in open fifths with the
 * third left out wherever the F is sounding, so nothing in the valley sounds
 * friendly. Everything sits far apart and low, and the silence between the
 * hits is the music: a footstep, a long wait, the other footstep.
 *
 * Act one is the four who make it a stomp: the tuba, the giant drum (a 808
 * kick and the bass drum together, accented on beat one, the second foot
 * lighter on beat three), the bone xylophone with the tune and the low
 * trombones holding open fifths under it. Granny's theme is played by the
 * bones at half speed: every eighth-note of the tune becomes a quarter, so
 * each of its bars is spread over two, and its held notes are silences the
 * valley echo fills.
 *
 * The tune is always there: the bones play all eight bars (the first phrase
 * comes back in bar five and the last bar steps down home to E), the horn
 * doubles it an octave below in the second half, and everything else keeps
 * out of the way: tuba and drum on the beats, trombones holding the chord, the
 * pterodactyl screeching only where the tune holds still. The whole band is
 * passed through a filter that opens as the valley fills, with a long echo on
 * the tune.
 */

import type { Score } from '../orchestra/score.types';
import { VALLEY_ROOM } from './rooms';
import { line } from './shared';
import { DINO_SEATS } from './dino.parts';

/** The valley fills from a muffled rumble to the open sky. */
const VALLEY_AIR = { closedHz: 700, openHz: 14000 } as const;
/** A long echo off the cliffs on the voices that carry: about a second and a quarter. */
const CLIFF_ECHO = {
  steps: 6,
  feedback: 0.35,
  mix: 0.2,
  seats: ['bones', 'horn', 'pterodactyl', 'roar'],
} as const;

export const DINO_SCORE: Score = {
  id: 'dino',
  bpm: 80,
  tonic: 'E',
  mode: 'phrygian',
  chords: ['Em', 'Em', 'F', 'Em', 'Em', 'F', 'Dm', 'F Em'],
  swing: 0,
  // Levelled against the Garden's band by offline render.
  trim: 1.25,
  fx: { delay: CLIFF_ECHO, fullness: VALLEY_AIR },

  bed: [
    line('cello_sus', 38, 0.12, ['r+f - - - - - - -'], true),
    line('bass_drum', 0, 0.2, ['x . . . . . . .', '.']),
    line('shaker', 0, 0.08, ['. . x? . . . . .']),
  ],

  seats: DINO_SEATS,

  lineup: [
    'tuba',
    'stomp',
    'bones',
    'trombones',
    'cellos',
    'bassoon',
    'timpani',
    'horn',
    'toms',
    'clank',
    'raptor',
    'contrabass',
    'rattle',
    'pterodactyl',
    'roar',
    'volcano',
    'stonebell',
    'tail',
  ],

  // The last third: the ground starts to shake. Every beat is a footfall, and the toms roll into each bar.
  finale: [
    line('bass_drum', 0, 0.6, ['x . . . x . . . x . . . x . x .']),
    line('cello_pizz', 40, 0.45, ['r . r . f, . r r']),
    line('tom_lo', 0, 0.4, ['. . . . . . . . . . . . x? x x x!']),
  ],
  // The stampede: everything in the valley running the same way at once, the horns calling over the top.
  frenzy: [
    line('syn_kick_808', 0, 0.9, ['x . . x . . x . x . . x . . x x']),
    line('tuba_stac', 38, 0.6, ['z z . z z . z z']),
    line('tom_lo', 0, 0.45, ['x x x x x x x x x x x x x! x! x! x!']),
    line('cymbal_crash', 0, 0.35, ['x . . . . . . .']),
    line('trombone_sus', 38, 0.5, ['r+f - - - - - - -', 'f+o - - - r+f - - -'], true),
    line('horn_sus', 52, 0.45, ['1 - - - 4 - - -'], true),
    line('syn_zap', 0, 0.3, ['x . . . . . . .', '.']),
  ],

  // A wide open valley, which hands the sound back from the cliffs; the herd's own brass and drums play the set pieces.
  room: VALLEY_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'anvil',
      ting: 'cowbell',
      boom: 'timpani',
      thump: 'syn_kick_808',
      bass: 'tuba_stac',
      sustain: 'trombone_sus',
      pad: 'clarinet_sus',
      lead: 'xylo',
      pluck: 'marimba',
      chime: 'xylo',
      tap: 'xylo',
      knock: 'marimba',
    },
  },
};
