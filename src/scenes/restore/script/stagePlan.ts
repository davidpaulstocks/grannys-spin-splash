/**
 * The verses of a place (pure, unit-tested): where the three padlocks fall, which seats belong to
 * which verse, which sketches may fade in next (never more than `maxFadedVisible`), and when the
 * padlock and the bus are due.
 */

import { maxFadedVisible, stageMarks } from '../restoreRules';
import type { CastState } from '../restore.types';
import { PADLOCK_COUNT } from './script.data';

export interface Verse {
  /** 0 to 2. */
  readonly index: number;
  /** First seat of the verse. */
  readonly from: number;
  /** One past its last seat; the verse is done when this many are back. */
  readonly to: number;
}

export interface StagePlan {
  readonly musicians: number;
  readonly marks: readonly [number, number, number];
  readonly verses: readonly Verse[];
}

/** The three verses of a place of `musicians` at `placeIndex` on the journey. */
export function stagePlan(placeIndex: number, musicians: number): StagePlan {
  const marks = stageMarks(placeIndex, musicians);
  const verses = marks.map((to, index) => ({
    index,
    from: index === 0 ? 0 : (marks[index - 1] ?? 0),
    to,
  }));
  return { musicians: Math.max(1, Math.floor(musicians)), marks, verses };
}

/** The verse a seat sings in. */
export function verseOf(plan: StagePlan, seat: number): number {
  const v = plan.verses.find((verse) => seat < verse.to);
  return v ? v.index : PADLOCK_COUNT - 1;
}

/** Faded or soaking musicians on stage. */
export function fadedShown(states: readonly CastState[]): number {
  return states.filter((s) => s === 'faded' || s === 'soaking').length;
}

/**
 * The seats to fade in now: hidden seats of the verse in progress (`stage` verses finished), in
 * line-up order, as many as the room under `maxFadedVisible` allows.
 */
export function seatsToShow(
  plan: StagePlan,
  stage: number,
  placeIndex: number,
  states: readonly CastState[],
): number[] {
  const verse = plan.verses[stage];
  if (!verse) return [];
  const back = states.filter((s) => s === 'back').length;
  const room = maxFadedVisible(placeIndex, back) - fadedShown(states);
  const hidden: number[] = [];
  for (let seat = verse.from; seat < verse.to; seat++)
    if (states[seat] === 'hidden') hidden.push(seat);
  return hidden.slice(0, Math.max(0, room));
}

/** True when any seat of the verse in progress has not yet been shown. */
export function hiddenInVerse(
  plan: StagePlan,
  stage: number,
  states: readonly CastState[],
): boolean {
  const verse = plan.verses[stage];
  if (!verse) return false;
  for (let seat = verse.from; seat < verse.to; seat++) if (states[seat] === 'hidden') return true;
  return false;
}

/** True when the verse in progress is complete and its padlock is due. */
export function padlockDue(plan: StagePlan, stage: number, backCount: number): boolean {
  const mark = plan.marks[stage];
  return mark !== undefined && backCount >= mark;
}

/** True when verse three has its first musician back (or has none): the bus pulls in. */
export function busShouldArrive(plan: StagePlan, stage: number, backCount: number): boolean {
  if (stage < PADLOCK_COUNT - 1) return false;
  return backCount > plan.marks[1] || plan.marks[1] >= plan.musicians;
}
