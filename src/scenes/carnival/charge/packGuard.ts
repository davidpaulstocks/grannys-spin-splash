/**
 * The charge lesson's pack is the lesson: a level-up's wash must not take it (the wash pops the whole
 * field). The pack's members are kept here while they stand; `LevelWash` passes them by.
 */

const held = new WeakSet<object>();

/** Marks (`on`) or frees a pack member. */
export function holdForLesson(t: object, on: boolean): void {
  if (on) held.add(t);
  else held.delete(t);
}

/** Whether `t` stands in the lesson's pack (a level-up's wash leaves it). */
export function heldForLesson(t: object): boolean {
  return held.has(t);
}

let packOut = false;

/** The lesson's pack is on the field (`on`) or gone. */
export function setPackOut(on: boolean): void {
  packOut = on;
}

/** Whether the lesson's pack is on the field: the idle show waits (the demo hand is the idle answer then). */
export function lessonPackOut(): boolean {
  return packOut;
}
