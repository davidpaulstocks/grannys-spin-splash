/** What the lessons say to the hint hand and to the aim while one is out (nothing is saved; every getter is the plain game's value otherwise). */

import type { Lesson } from './first30.data';
import { meantFor, type Pt } from './first30Rules';

interface Out {
  readonly lesson: Lesson;
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

let out: Out | null = null;
let used = false;

export const first30Used = (): boolean => used;
export function markFirst30(on = true): void {
  used = on;
}
/** The lesson's creature now and where it is (the crosser: where water meets it), or null. */
export function setLesson(o: Out | null): void {
  out = o;
}

/** Where the hint hand should pull toward, or null: it finds its own. */
export const lessonHand = (): Pt | null => out;
/** How long the hand's pull is, px, or `was`. */
export const lessonPull = (was: number): number => out?.lesson.pullPx ?? was;
/** How much sooner an idle player sees the hand again. */
export const lessonHurry = (): number => out?.lesson.hurry ?? 1;

let clicked: Pt | null = null;
/** A click at `at` throws now: where it was, before the plan turned it to a creature of its own choosing. */
export function lessonClick(at: Pt): void {
  clicked = out ? { x: at.x, y: at.y } : null;
}

/** A throw meant for the lesson's creature lands on it: where to send it and the one thing it may meet, or null. */
export function lessonAim(
  muzzle: () => Pt,
  x: number,
  y: number,
): (Pt & { onlyId: number }) | null {
  const at = clicked ?? { x, y };
  clicked = null;
  if (!out || !meantFor(out.lesson, muzzle(), at, out)) return null;
  return { x: out.x, y: out.y, onlyId: out.id };
}
