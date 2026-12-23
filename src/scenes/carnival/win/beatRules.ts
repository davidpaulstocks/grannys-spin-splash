/**
 * Beat lists as pure rules (unit-tested): the end of a place and the welcome back are each one list
 * of beats with durations, every beat showing one idea (`win.data.ts`). This is the maths over a
 * list: where a time falls, how far through a cue it is, what is on screen, and the one-idea rule
 * itself (never two progress pictures at once, fades included). Nothing here knows Phaser.
 */

/** What a part of the moment is to the one-idea rule: only one 'progress' part may be on screen at a time. */
export type PartKind = 'hero' | 'accent' | 'progress' | 'world';

/** One beat: its name, how long it lasts and the parts it shows. */
export interface BeatSpec<P extends string = string> {
  readonly id: string;
  readonly ms: number;
  readonly shows: readonly P[];
}

/** A cue inside a beat: when it starts (ms from the beat's start) and how long it takes. */
export interface CueSpec {
  readonly beat: string;
  readonly at: number;
  readonly ms: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** The whole list's length, ms. */
export function totalMs(beats: readonly BeatSpec[]): number {
  return beats.reduce((sum, b) => sum + b.ms, 0);
}

/** When beat `id` starts, ms from the first beat's start (the list's length when there is no such beat). */
export function beatStart(beats: readonly BeatSpec[], id: string): number {
  let t = 0;
  for (const b of beats) {
    if (b.id === id) return t;
    t += b.ms;
  }
  return t;
}

/** The beat at time `t` (the last one from its end on) and how far through it, 0 to 1. */
export function beatAt<B extends BeatSpec>(
  beats: readonly B[],
  t: number,
): { readonly beat: B; readonly index: number; readonly k: number } {
  let from = 0;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i] as B;
    if (t < from + b.ms || i === beats.length - 1)
      return { beat: b, index: i, k: b.ms > 0 ? clamp01((t - from) / b.ms) : 1 };
    from += b.ms;
  }
  throw new Error('a beat list needs at least one beat');
}

/** How far cue `c` has run at time `t`, 0 to 1 (a cue of no length is a step). */
export function cueK(beats: readonly BeatSpec[], c: CueSpec, t: number): number {
  const from = beatStart(beats, c.beat) + c.at;
  if (c.ms <= 0) return t >= from ? 1 : 0;
  return clamp01((t - from) / c.ms);
}

/** When cue `c` ends, ms from the list's start. */
export function cueEnd(beats: readonly BeatSpec[], c: CueSpec): number {
  return beatStart(beats, c.beat) + c.at + c.ms;
}

/** Where a part is on screen: from the start of the first beat that shows it to the end of the last, plus its fade out. */
export interface PartWindow<P extends string = string> {
  readonly part: P;
  readonly from: number;
  readonly to: number;
}

/** Every part's window over the list; `fadeOut` is how long a part takes to leave after its last beat. */
export function partWindows<P extends string>(
  beats: readonly BeatSpec<P>[],
  fadeOut: Partial<Record<P, number>> = {},
): PartWindow<P>[] {
  const out = new Map<P, { from: number; to: number }>();
  let t = 0;
  for (const b of beats) {
    for (const p of b.shows) {
      const w = out.get(p);
      if (w) w.to = t + b.ms;
      else out.set(p, { from: t, to: t + b.ms });
    }
    t += b.ms;
  }
  return [...out].map(([part, w]) => ({ part, from: w.from, to: w.to + (fadeOut[part] ?? 0) }));
}

/** The parts on screen at `t`. */
export function onScreen<P extends string>(windows: readonly PartWindow<P>[], t: number): Set<P> {
  return new Set(windows.filter((w) => t >= w.from && t < w.to).map((w) => w.part));
}

/**
 * The most parts of kind `kind` on screen at once, over every moment of the list. `before` are
 * windows of things already on screen when the list starts (the rail stepping aside).
 */
export function mostAtOnce<P extends string>(
  windows: readonly PartWindow<P>[],
  kindOf: Readonly<Record<P, PartKind>>,
  kind: PartKind,
  before: readonly { readonly from: number; readonly to: number }[] = [],
): number {
  const spans = [...windows.filter((w) => kindOf[w.part] === kind), ...before];
  let most = 0;
  // Overlaps can only begin where a span begins: count the spans covering each start.
  for (const s of spans) {
    const at = spans.filter((o) => o.from <= s.from && s.from < o.to).length;
    most = Math.max(most, at);
  }
  return most;
}

/** A beat list's clock: `t` ms of real time in; a skip at `skippedAt` jumps to the last beat and runs it short. */
export interface BeatClock {
  t: number;
  skippedAt: number | null;
}

export function newBeatClock(): BeatClock {
  return { t: 0, skippedAt: null };
}

/** When the last beat begins. */
export function lastBeatStart(beats: readonly BeatSpec[]): number {
  return totalMs(beats) - (beats[beats.length - 1]?.ms ?? 0);
}

/** The clock's time on the list: real time, or after a skip the last beat played in `skipMs`. */
export function beatTime(beats: readonly BeatSpec[], c: BeatClock, skipMs: number): number {
  if (c.skippedAt === null) return c.t;
  const last = beats[beats.length - 1]?.ms ?? 0;
  return lastBeatStart(beats) + (c.t - c.skippedAt) * (skipMs > 0 ? last / skipMs : 1);
}

/** A press: from `guardMs` on, and before the last beat, it skips to that beat. Returns whether it did. */
export function skipToLast(
  beats: readonly BeatSpec[],
  c: BeatClock,
  guardMs: number,
  skipMs: number,
): boolean {
  if (c.skippedAt !== null || c.t < guardMs || beatTime(beats, c, skipMs) >= lastBeatStart(beats))
    return false;
  c.skippedAt = c.t;
  return true;
}

/** True when every cue lies inside its own beat (so each idea keeps to its beat). */
export function cuesInsideBeats(beats: readonly BeatSpec[], cues: readonly CueSpec[]): boolean {
  return cues.every((c) => {
    const b = beats.find((q) => q.id === c.beat);
    return !!b && c.at >= 0 && c.ms >= 0 && c.at + c.ms <= b.ms;
  });
}
