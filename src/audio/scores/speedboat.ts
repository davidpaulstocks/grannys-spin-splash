/**
 * Speedboat: surf rock in E minor at 172 BPM, drenched in reverb.
 *
 * Surf music is a lead guitar played so fast it hums. The melody is picked as
 * a tremolo, every note repeated in sixteenths for as long as it lasts
 * (`tremoloPicked` turns the tune's eighth-note bars into that), through a
 * driven amp, with the whole band sitting in the wettest room in the game.
 * Underneath it: a bass running eighths without a gap, drums that hit the snare
 * on two, the "and" of two, and four (the surf backbeat, a little off-balance on
 * purpose), and an organ stabbing on the off-beats. Every phrase ends with a
 * tom roll into the next, and at the cadence a laser-like dive bomb stands in
 * for the guitarist's slide down the neck.
 *
 * ONE tune, eight bars, played right through by the lead guitar. Its first bar
 * is the first bar of Granny's theme (fifth, third, fifth, octave); it runs up
 * to the top E and down again, the opening bar comes back on bar three, a
 * rising answer lifts it in the second half and it lands on the home note.
 * Everyone who carries a tune carries THAT tune: a second guitar an octave
 * below, the vibraphone an octave above, the saxophone a third under in the
 * second half. Everyone else keeps out of its way.
 *
 * Line-up: the drums, the bass, the guitar and the organ first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { shiftDegrees } from './degreeShift';
import { OPEN_WATER_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The tune, in eighth-note bars as everyone else reads it. */
const TUNE: Bars = [
  "5 - 3 5 1' - 5 -",
  "3' - 2' 1' 7 - 5 -",
  "5 - 3 5 1' - 5 -",
  '6 - 5 4 3 - 2 -',
  "3 - 5 1' 3' - 1' -",
  '7 - 6 5 6 - 7 -',
  "1' - 7 6 5 - 3 -",
  '1 - - - - - - -',
];
/** What a barely-spinning guitarist plays of it: the shape, two notes a bar. */
const OUTLINE: Bars = ["5 1'", "3' 5", "5 1'", '6 3', "3 1'", '7 7', "1' 5", '1 -'];

/**
 * Picks a tune as a tremolo: sixteen tokens a bar, each note repeated for as
 * long as it is held, rests left as rests.
 */
export function tremoloPicked(bars: Bars): Bars {
  return bars.map((bar) => {
    let last = '.';
    return bar
      .trim()
      .split(/\s+/)
      .map((token) => {
        if (token !== '-') last = token;
        return last === '.' ? '. .' : `${last} ${last}`;
      })
      .join(' ');
  });
}

const PICKED = tremoloPicked(TUNE);
const PICKED_DOWN = tremoloPicked(shiftDegrees(TUNE, -7));

/** The surf backbeat: snare on two, the and of two, and four. */
const SNARE = '. . . . x! . x? . . . . . x! . . .';
/** The tom roll that tips each phrase into the next. */
const FILL = '. . . . x! . x? . . . . . x x x x';

const SPRING = {
  steps: 2,
  feedback: 0.35,
  mix: 0.25,
  seats: ['guitar', 'twang', 'vibes'],
} as const;
const OPENING = { closedHz: 1100, openHz: 17000 } as const;
const PICKING = { rateHz: 12, depth: 0.3 } as const;
const LEAD_DRIVE = 0.6;

export const SPEEDBOAT_SCORE: Score = {
  id: 'speedboat',
  bpm: 172,
  tonic: 'F#',
  mode: 'minor',
  chords: ['F#m', 'D', 'E', 'F#m', 'F#m', 'Bm', 'E', 'F#m'],
  swing: 0,
  fx: { delay: SPRING, fullness: OPENING },

  bed: [
    line('syn_strings', 54, 0.1, ['a+c - - - - - - -'], true),
    line('kick', 0, 0.2, ['x . . . . . . . x . . . . . . .']),
    line('shaker', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    struck(
      'drums',
      'Surf Drums',
      'snare_kit',
      0,
      1.0,
      [SNARE, SNARE, SNARE, FILL, SNARE, SNARE, SNARE, FILL],
      {
        light: ['. . x .', '. . x? .'],
        with: [line('kick', 0, 0.7, ['x . . . . . x . x . . . . . . .'])],
        spray: 'tom_hi',
      },
    ),
    struck('bass', 'Electric Bass', 'ebass', 30, 0.9, ['z! z? z z? z! z? z z?'], {
      light: ['z . . .'],
      sprayFloor: 42,
    }),
    struck('guitar', 'Surf Guitar', 'jazz_guitar', 61, 1.0, PICKED, {
      icon: 'electric_guitar',
      drive: LEAD_DRIVE,
      tremolo: PICKING,
      light: OUTLINE,
      ornament: line('jazz_guitar', 73, 0.3, PICKED),
    }),
    struck(
      'organ',
      'Farfisa Organ',
      'syn_organ',
      57,
      0.5,
      ['. . a+c . . . . . . . a+c . . . . .'],
      {
        icon: 'organ',
        light: ['. . a+c .'],
      },
    ),
    struck('twang', 'Baritone Guitar', 'jazz_guitar', 42, 0.55, PICKED_DOWN, {
      icon: 'acoustic_guitar',
      drive: LEAD_DRIVE,
      tremolo: PICKING,
      light: ['.', '5, 1', '.', '6, 3'],
    }),
    struck('hats', 'Hi-hat', 'hat_closed', 0, 0.45, ['x? x? x? x? x? x? x? x?'], {
      light: ['x . x .'],
    }),
    held('strings', 'Pad Strings', 'syn_strings', 57, 0.4, ['a+c - - - - - - -'], {
      light: ['a - - -'],
    }),
    held(
      'sax',
      'Tenor Sax',
      'tenor_sus',
      57,
      0.55,
      [...Array<string>(4).fill('.'), ...shiftDegrees(TUNE, -2).slice(4)],
      {
        light: ['.', '.', '.', '.', '3 1', '5 3', '4, 3', '6, -'],
      },
    ),
    struck(
      'toms',
      'Floor Toms',
      'tom_lo',
      0,
      0.6,
      [
        '.',
        '.',
        '.',
        '. . . . . . . . . . . . x x x x',
        '.',
        '.',
        '.',
        '. . . . . . . . x x x x x x x x',
      ],
      {
        light: ['.', '.', '.', '. . . x'],
      },
    ),
    struck(
      'dive',
      'Dive Bomb',
      'syn_zap',
      0,
      0.5,
      ['.', '.', '.', '.', '.', '.', '.', '. . . . . . . . . . . . x . . .'],
      {
        icon: 'turntable',
        light: ['.', '.', '.', '.', '.', '.', '.', '. . . x'],
      },
    ),
    struck('shaker', 'Maracas', 'shaker', 0, 0.35, ['x . x? . x . x? .'], {
      light: ['x . . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.35, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 61, 0.5, shiftDegrees(TUNE, 7), {
      light: ['5 .', "3' .", '5 .', '6 .', '3 .', '7 .', "1' .", '1 .'],
    }),
    struck(
      'trumpet',
      'Muted Trumpet',
      'trumpet_mute',
      61,
      0.4,
      ['a+c . . . . . . . . . . . . . . .', '.'],
      {
        light: ['a . . .', '.'],
      },
    ),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.3, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('claps', 'Handclaps', 'syn_clap', 0, 0.4, ['. . . . x . . . . . . . x . . .'], {
      light: ['. . x .'],
    }),
    struck(
      'crash',
      'Crash Cymbal',
      'crash',
      0,
      0.45,
      ['x . . . . . . . . . . . . . . .', '.', '.', '.'],
      {
        icon: 'cymbal',
        light: ['x . . .', '.', '.', '.'],
      },
    ),
    held('wind', 'Sea Spray', 'syn_wind', 0, 0.3, ['x - - - - - - -'], {
      icon: 'speaking_trumpet',
      light: ['x -'],
    }),
  ],

  lineup: [
    'drums',
    'bass',
    'guitar',
    'organ',
    'twang',
    'hats',
    'strings',
    'sax',
    'toms',
    'dive',
    'shaker',
    'tambourine',
    'vibes',
    'trumpet',
    'cowbell',
    'claps',
    'crash',
    'wind',
  ],

  // The last third: the toms roll under every phrase and the crash lands on the bar line.
  finale: [
    line('tom_lo', 0, 0.45, ['x . x . x . x . x . x . x x x x']),
    line('crash', 0, 0.35, ['x . . . . . . . x . . . . . . .']),
  ],
  // Full throttle: the guitar tremolo-picks the opening of the tune over a four-on-the-snare drum roll.
  frenzy: [
    line('jazz_guitar', 61, 0.55, tremoloPicked(["5 - 3 5 1' - 5 -"]), false, LEAD_DRIVE),
    line('snare_kit', 0, 0.6, ['x! x? x x? x! x? x x? x! x? x x? x! x? x x?']),
    line('kick', 0, 0.8, ['x . . . x . . . x . . . x . . .']),
    line('syn_organ', 57, 0.4, ['a+c - - - a+c - - - a+c - - - a+c - - -'], true),
    line('syn_zap', 0, 0.4, ['x . . . . . . . . . . . x . . .']),
    line('crash', 0, 0.45, ['x . . . . . . . x . . . . . . .']),
  ],

  room: OPEN_WATER_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'crash',
      shimmer: 'shaker',
      ting: 'hat_open',
      boom: 'kick',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'syn_strings',
      pad: 'syn_organ',
      lead: 'syn_lead_saw',
      pluck: 'harp',
      chime: 'syn_bell_fm',
      tap: 'syn_bell_fm',
      knock: 'vibes',
    },
  },
};
