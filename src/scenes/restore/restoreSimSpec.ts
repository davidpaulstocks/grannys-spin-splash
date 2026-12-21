/**
 * Section 3.3 of docs/FINAL_STRATEGY.md as data (lane 14): the window each mark must fall in for a
 * quick and a relaxed player, and the floor a mashing player must not beat. `checkSpec` reads a
 * simulated journey against them and names every mark that misses, so a change of constant shows up
 * as a named line, never as a silent drift.
 */

import type { SimMarks } from './restoreSim';

export interface Window {
  readonly from: number;
  readonly to: number;
}

type Marker = (m: SimMarks) => number;

/** The marks of the table that are seconds from the first input, with how to read each from a journey. */
export const MARKS: Readonly<Record<string, Marker>> = {
  firstBack: (m) => m.places[0]?.firstBackS ?? Infinity,
  padlock1: (m) => m.places[0]?.padlockS[0] ?? Infinity,
  padlock2: (m) => m.places[0]?.padlockS[1] ?? Infinity,
  padlock3: (m) => m.places[0]?.padlockS[2] ?? Infinity,
  kitchenPlayable: (m) => m.places[1]?.playableS ?? Infinity,
  kitchenDone: (m) => m.places[1]?.doneS ?? Infinity,
};

/** The windows for a quick and a relaxed player, seconds. */
export const WINDOWS: Readonly<Record<'quick' | 'relaxed', Readonly<Record<string, Window>>>> = {
  quick: {
    firstBack: { from: 5, to: 9 },
    padlock1: { from: 20, to: 30 },
    padlock2: { from: 36, to: 48 },
    padlock3: { from: 62, to: 78 },
    kitchenPlayable: { from: 80, to: 95 },
    kitchenDone: { from: 190, to: 230 },
  },
  relaxed: {
    firstBack: { from: 10, to: 18 },
    padlock1: { from: 40, to: 55 },
    padlock2: { from: 70, to: 90 },
    padlock3: { from: 120, to: 145 },
    kitchenPlayable: { from: 145, to: 175 },
    kitchenDone: { from: 350, to: 420 },
  },
};

/** The floors for a player who mashes: no mark sooner than this, seconds. */
export const FLOORS: Readonly<Record<string, number>> = {
  firstBack: 3,
  padlock1: 12,
  padlock2: 21,
  padlock3: 38,
  kitchenPlayable: 50,
  kitchenDone: 115,
};

/** Beats begun in the first 30 s: at most this many, by player. */
export const MOST_BEATS_IN_FIRST_30 = { quick: 7, relaxed: 4, mashing: 10 } as const;
/** The longest stretch with nothing new in the first 6 minutes: at most this many seconds. */
export const LONGEST_QUIET_S = { quick: 30, relaxed: 55 } as const;
/** First colour: under this many seconds, for everyone. */
export const FIRST_COLOUR_UNDER_S = 1;

/** Every mark of `m` that misses the specification, as a line each (empty when the design meets it). */
export function checkSpec(m: SimMarks): string[] {
  const out: string[] = [];
  const name = m.player;
  if (!(m.firstColourS < FIRST_COLOUR_UNDER_S)) out.push(`${name} firstColour ${m.firstColourS}`);
  for (const [mark, read] of Object.entries(MARKS)) {
    const v = read(m);
    if (name === 'quick' || name === 'relaxed') {
      const w = WINDOWS[name][mark];
      if (w && (v < w.from || v > w.to)) out.push(`${name} ${mark} ${v.toFixed(1)}`);
    } else if (name === 'mashing') {
      const f = FLOORS[mark];
      if (f !== undefined && v < f) out.push(`${name} ${mark} ${v.toFixed(1)}`);
    }
  }
  const beats = MOST_BEATS_IN_FIRST_30[name as keyof typeof MOST_BEATS_IN_FIRST_30];
  if (beats !== undefined && m.beatsInFirst30 > beats)
    out.push(`${name} beatsInFirst30 ${m.beatsInFirst30}`);
  const quiet = LONGEST_QUIET_S[name as keyof typeof LONGEST_QUIET_S];
  if (quiet !== undefined && m.longestQuietS > quiet)
    out.push(`${name} longestQuiet ${m.longestQuietS.toFixed(1)}`);
  if (m.closeBeats > 0) out.push(`${name} closeBeats ${m.closeBeats}`);
  if (m.loopBreaks > 0) out.push(`${name} loopBreaks ${m.loopBreaks}`);
  return out;
}
