/**
 * WP8 WAVES (docs/WP8_WAVES_2026-12-30.md; docs/FABLE_ASSESSMENT_2026-12-30.md finding 3): the lawn is never empty and the bunch
 * comes back. Every number of both rules is here; the rules are in `thinRules.ts`, `bunchHold.ts` and `WaveFlow.ts`.
 * Only the lively Garden plays them (`spectacleNow()`), so the other worlds' pace is as it was.
 */

/** The kill switch: false (or `?waveflow=0` where test links work) is the waves as they were. */
export const WAVE_FLOW_ON = true;
export const WAVE_FLOW_PARAM = 'waveflow';

/**
 * The thin-field rule: fewer than `minVisible` creatures in view for `graceMs` throws the next ones or ends the wave. The brief said
 * one or none for a second; creatures take about a second to fly into view, so the rule acts at three and under, after 0.2 s, to keep
 * the lawn at two or more in view.
 */
export const THIN = {
  minVisible: 4,
  graceMs: 200,
  /** A field that has been thin this long may take at least this many more whatever the stage's cap says. */
  starvedRoom: 3,
} as const;

/** The formation that comes back every 8 to 10 s of a wave. */
export const BUNCH = {
  /** The gap before each bunch, ms, in turn (a cycle, so the rhythm is not a metronome). */
  everyMs: [8000, 9000, 10000, 8500, 9500] as readonly number[],
  /** How many arrive together (five to seven). */
  size: { landscape: 6, portrait: 5 },
  /** The stage may hold this many more than its cap for a bunch's sake. */
  overshoot: 8,
  /** The gap between neighbours, in creature sizes (a crowd: inside any splash's reach). */
  spacing: 0.95,
  /** Wholly in view, they stand still this long, ms. */
  holdMs: 1000,
  /** A bunch that is not wholly in view by this time is given up on (it still plays as creatures), ms. */
  readyTimeoutMs: 4500,
} as const;

/** The flock between waves, in the lively Garden: it starts as the clear's wash has taken its list, so the lawn is never bare. */
export const FLOCK_WP8 = { afterMs: 120, gapMs: 150, size: 5 } as const;
