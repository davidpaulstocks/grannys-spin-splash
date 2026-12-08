/**
 * A score compiled for playing: every line of notation turned into timed
 * events once, in the score's own metre, so the conductor only looks notes
 * up. Pure (no Web Audio).
 */

import type { ChannelRoute } from './effects';
import type { Metre } from './metre';
import { compileBars, thinToBeats, type PatternEvent } from './pattern';
import { BARS_PER_FORM, type Line, type Part, type Score } from './score.types';
import { chord, type Chord } from './theory';

export interface CompiledLine {
  readonly line: Line;
  readonly bars: readonly (readonly PatternEvent[])[];
}

export interface CompiledSeat {
  readonly part: Part;
  readonly full: CompiledLine;
  readonly light: CompiledLine;
  readonly extras: readonly CompiledLine[];
  readonly ornament: CompiledLine | null;
  /** True for unpitched parts, whose spray is the hit itself rather than a chord tone. */
  readonly percussive: boolean;
  /** Where the seat's channel connects (spared the duck, feeds the delay). */
  readonly route: ChannelRoute;
}

/** Compiles one line, or `bars` of notation standing in for the line's own. */
export function compileLine(line: Line, metre: Metre, bars = line.bars): CompiledLine {
  return { line, bars: compileBars(bars, metre.stepsPerBar) };
}

/** One chord per half bar across the form; "C D" in a bar changes chord at the half bar. */
export function compileChords(score: Score): readonly Chord[] {
  if (score.chords.length !== BARS_PER_FORM) {
    throw new Error(`Score "${score.id}" needs ${BARS_PER_FORM} bars of chords`);
  }
  return score.chords.flatMap((symbols) => {
    const [first = '', second = first] = symbols.trim().split(/\s+/);
    return [chord(first), chord(second)];
  });
}

/** The channel route an id gets from the score's effects: a ducking id bypasses the duck, a delayed one sends. */
export function routeFor(score: Score, id: string | undefined): ChannelRoute {
  const fx = score.fx;
  if (!fx || id === undefined) return { bypassDuck: false, delaySend: false };
  return {
    bypassDuck: fx.duck?.seats.includes(id) ?? false,
    delaySend: fx.delay?.seats?.includes(id) ?? false,
  };
}

/** The first `band` seats of the score's line-up, compiled. */
export function compileSeats(score: Score, band: number, metre: Metre): readonly CompiledSeat[] {
  const byId = new Map(score.seats.map((part) => [part.id, part]));
  const seated = score.lineup
    .slice(0, Math.max(1, band))
    .map((id) => byId.get(id))
    .filter((part): part is Part => part !== undefined);
  return seated.map((part) => {
    const full = compileLine(part, metre);
    return {
      part,
      full,
      light: part.light
        ? compileLine(part, metre, part.light)
        : { line: part, bars: full.bars.map((events) => thinToBeats(events, metre.stepsPerBeat)) },
      extras: (part.with ?? []).map((line) => compileLine(line, metre)),
      ornament: part.ornament ? compileLine(part.ornament, metre) : null,
      percussive: full.bars.every((bar) => bar.every((event) => event.kind === 'hit')),
      route: routeFor(score, part.id),
    };
  });
}
