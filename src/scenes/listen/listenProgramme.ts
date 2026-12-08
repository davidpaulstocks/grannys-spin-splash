/**
 * The listening page's programme (no Phaser, unit-tested): what a band plays
 * while it is being auditioned. It is the shape of a good gig in miniature,
 * so each band is heard the way a player meets it: the first three musicians
 * (who must already sound like music), then half the band, then everyone,
 * the finale's push, the lean-in, Splash Frenzy and the closing chord.
 */

export type ListenStage = 'opening' | 'half' | 'whole' | 'finale' | 'leanIn' | 'frenzy' | 'done';

/** What the band is doing at one moment of the programme. */
export interface ListenMoment {
  readonly stage: ListenStage;
  /** How many musicians, in line-up order, are playing at full speed. */
  readonly seats: number;
  /** How far through a round the music is told it is: past two thirds brings the finale lines in. */
  readonly progress: number;
}

/** How long each stage lasts, in bars, in the order they are played. */
export const LISTEN_STAGE_BARS: readonly (readonly [ListenStage, number])[] = [
  ['opening', 4],
  ['half', 4],
  ['whole', 4],
  ['finale', 3],
  ['leanIn', 1],
  ['frenzy', 4],
];

/** The first musicians of a line-up: a root, a harmony and a tune. */
export const OPENING_SEATS = 3;
/** The share of the band playing in the 'half' stage. */
const HALF_BAND = 0.5;
const BEATS_PER_BAR = 4;
const SECONDS_PER_MINUTE = 60;
/** Round progress before the finale, and in it (the finale begins at two thirds). */
const EARLY_PROGRESS = 0.3;
const FINALE_PROGRESS = 0.85;

/** What the page calls each stage. */
export const LISTEN_STAGE_LABEL: Readonly<Record<ListenStage, string>> = {
  opening: 'The first three',
  half: 'Half the band',
  whole: 'The whole band',
  finale: 'The last push',
  leanIn: 'The last push',
  frenzy: 'SPLASH FRENZY!',
  done: 'Tap a world to hear its band',
};

/** How long one bar lasts at this tempo (`beatsPerBar` is 4 unless the score is in 3/4, 6/8 or 12/8). */
export function barSeconds(bpm: number, beatsPerBar = BEATS_PER_BAR): number {
  return (beatsPerBar * SECONDS_PER_MINUTE) / bpm;
}

/** The whole programme's length at this tempo, in seconds. */
export function programmeSeconds(bpm: number, beatsPerBar = BEATS_PER_BAR): number {
  return (
    LISTEN_STAGE_BARS.reduce((bars, [, length]) => bars + length, 0) * barSeconds(bpm, beatsPerBar)
  );
}

function seatsFor(stage: ListenStage, bandSize: number): number {
  if (stage === 'done') return 0;
  if (stage === 'opening') return Math.min(OPENING_SEATS, bandSize);
  if (stage === 'half')
    return Math.max(Math.min(OPENING_SEATS, bandSize), Math.ceil(bandSize * HALF_BAND));
  return bandSize;
}

/** What a band of `bandSize` is doing `seconds` after its audition began, at this tempo. */
export function listenMoment(
  seconds: number,
  bpm: number,
  bandSize: number,
  beatsPerBar = BEATS_PER_BAR,
): ListenMoment {
  let bar = Math.max(0, seconds) / barSeconds(bpm, beatsPerBar);
  for (const [stage, length] of LISTEN_STAGE_BARS) {
    if (bar < length) {
      const late = stage === 'finale' || stage === 'leanIn' || stage === 'frenzy';
      return {
        stage,
        seats: seatsFor(stage, bandSize),
        progress: late ? FINALE_PROGRESS : EARLY_PROGRESS,
      };
    }
    bar -= length;
  }
  return { stage: 'done', seats: 0, progress: 1 };
}
